/*
 * vocab-tools.js
 * Adds Japanese playback and language controls to vocabulary tables.
 * Playback speed and language choices are remembered between visits.
 * Tables are recognised by their header cells (Romaji, English, Svenska,
 * 日本語, 中文), so it works even where the column order differs.
 */
(function () {
  'use strict';

  var LANGS = ['Romaji', 'English', 'Svenska', '日本語', '中文'];
  var MOBILE_DEFAULT = ['Romaji', 'English'];
  var KEY = 'vocab-langs-v1';

  // Load only the requested clip. Reuse the player for rapid taps and iOS.
  var audioBase = document.currentScript.dataset.audioBase;
  var creditsUrl = document.currentScript.dataset.credits;
  var player = new Audio();
  var active = null;
  var speed = 1;
  var feedback = document.createElement('span');
  feedback.className = 'vocab-feedback';
  feedback.setAttribute('role', 'status');
  var speaker = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14"/></svg>';
  var stopIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/></svg>';

  function resetPlayback() {
    player.pause();
    if (active) {
      var btn = active.button;
      btn.setAttribute('aria-label', btn.title = 'Listen to ' + btn.dataset.term + ' in Japanese');
      btn.classList.remove('is-playing');
      btn.innerHTML = speaker;
      active = null;
    }
  }

  window.addEventListener('pagehide', resetPlayback);
  player.onended = resetPlayback;

  function playTerm() {
    var btn = this;
    var stopping = active && active.button === btn;
    resetPlayback();
    feedback.textContent = '';
    if (stopping) return;

    var request = { button: btn };
    active = request;
    btn.classList.add('is-playing');
    btn.innerHTML = stopIcon;
    btn.setAttribute('aria-label', btn.title = 'Stop ' + btn.dataset.term);
    function failed() {
      if (request !== active) return;
      resetPlayback();
      feedback.textContent = 'Could not play audio. Tap the speaker to retry.';
    }
    player.onerror = failed;
    player.src = audioBase + btn.dataset.clip;
    player.defaultPlaybackRate = player.playbackRate = speed;
    player.play().catch(failed);
  }

  function speakerButton(text) {
    var name = text.replace(/\s*\[M\]/g, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vocab-speak';
    btn.dataset.term = name;
    btn.dataset.clip = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z]+/g, '-') + '.mp3';
    btn.setAttribute('aria-label', btn.title = 'Listen to ' + name + ' in Japanese');
    btn.innerHTML = speaker;
    btn.addEventListener('click', playTerm);
    return btn;
  }

  function addSpeedControl(bar) {
    var slowKey = 'vocab-slow';
    try { if (localStorage.getItem(slowKey) === 'true') speed = 0.7; } catch (e) {}
    var slow = document.createElement('button');
    slow.type = 'button';
    slow.className = 'vocab-speed';
    slow.textContent = 'Slow audio';
    slow.setAttribute('aria-pressed', String(speed !== 1));
    slow.addEventListener('click', function () {
      speed = speed === 1 ? 0.7 : 1;
      player.playbackRate = speed;
      slow.setAttribute('aria-pressed', String(speed !== 1));
      try { localStorage.setItem(slowKey, String(speed !== 1)); } catch (e) {}
    });
    bar.append(slow, feedback);
  }

  function isMobile() {
    return window.matchMedia('(max-width: 600px)').matches;
  }

  function loadChoice() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (e) { /* storage unavailable: fall through */ }
    return isMobile() ? MOBILE_DEFAULT.slice() : LANGS.slice();
  }

  function saveChoice(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  function headerTexts(table) {
    var row = table.tHead ? table.tHead.rows[0] : table.rows[0];
    if (!row) return [];
    return Array.prototype.map.call(row.cells, function (c) {
      return c.textContent.trim();
    });
  }

  function findVocabTables() {
    var all = document.querySelectorAll('.main-content table');
    return Array.prototype.filter.call(all, function (t) {
      var heads = headerTexts(t);
      var hits = heads.filter(function (h) { return LANGS.indexOf(h) > -1; });
      var hasRows = t.tBodies.length && t.tBodies[0].rows.length > 0;
      return hits.length >= 4 && hasRows;
    });
  }

  function prepareTable(table) {
    var heads = headerTexts(table);
    var romaji = heads.indexOf('Romaji');
    table.classList.add('vocab-table');
    Array.prototype.forEach.call(table.tBodies[0].rows, function (row) {
      Array.prototype.forEach.call(row.cells, function (cell, i) {
        cell.setAttribute('data-label', heads[i] || '');
        // Keep inline markup (including Mon markers) together on mobile.
        var text = document.createElement('span');
        text.append.apply(text, Array.from(cell.childNodes));
        cell.appendChild(text);
        if (i === romaji || (romaji === -1 && i < 2)) {
          cell.prepend(speakerButton(text.textContent));
        }
      });
    });
  }

  function applyChoice(tables, chosen) {
    tables.forEach(function (table) {
      var heads = headerTexts(table);
      var firstVisibleSet = false;

      // header row
      var headRow = table.tHead ? table.tHead.rows[0] : table.rows[0];
      Array.prototype.forEach.call(headRow.cells, function (cell, i) {
        var show = chosen.indexOf(heads[i]) > -1;
        cell.classList.toggle('vocab-hidden', !show);
      });

      // body rows
      Array.prototype.forEach.call(table.tBodies[0].rows, function (row) {
        firstVisibleSet = false;
        Array.prototype.forEach.call(row.cells, function (cell, i) {
          var show = chosen.indexOf(heads[i]) > -1;
          cell.classList.toggle('vocab-hidden', !show);
          cell.classList.remove('vocab-first');
          if (show && !firstVisibleSet) {
            // Keep the speaker accessible when the Romaji column is hidden.
            var speaker = row.querySelector('.vocab-speak');
            if (speaker && speaker.parentNode !== cell) cell.prepend(speaker);
            cell.classList.add('vocab-first');
            firstVisibleSet = true;
          }
        });
      });
    });
  }

  function buildToolbar(tables, chosen, available) {
    var bar = document.createElement('div');
    bar.className = 'vocab-toolbar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Languages and Japanese pronunciation');

    var title = document.createElement('span');
    title.className = 'vocab-toolbar__title';
    title.textContent = 'Show:';
    bar.appendChild(title);

    available.forEach(function (lang) {
      var label = document.createElement('label');
      label.className = 'vocab-toolbar__option';

      var box = document.createElement('input');
      box.type = 'checkbox';
      box.value = lang;
      box.checked = chosen.indexOf(lang) > -1;

      box.addEventListener('change', function () {
        var now = available.filter(function (l) {
          var el = bar.querySelector('input[value="' + l + '"]');
          return el && el.checked;
        });
        if (!now.length) {          // never allow an empty table
          box.checked = true;
          return;
        }
        saveChoice(now);
        applyChoice(tables, now);
      });

      label.appendChild(box);
      label.appendChild(document.createTextNode(' ' + lang));
      bar.appendChild(label);
    });

    addSpeedControl(bar);
    return bar;
  }

  function init() {
    var tables = findVocabTables();
    if (!tables.length) return;

    tables.forEach(prepareTable);
    // Quick Reference has two additional side-by-side term tables.
    document.querySelectorAll('.main-content table').forEach(function (table) {
      var pair = headerTexts(table).slice(0, 2).join('|');
      if (pair === 'Term A|Term B' || pair === 'Base word|Combined word') {
        table.classList.add('vocab-comparison');
        prepareTable(table);
      }
    });
    var available = LANGS.filter(function (lang) {
      return tables.some(function (table) { return headerTexts(table).includes(lang); });
    });
    var chosen = loadChoice().filter(function (lang) { return available.includes(lang); });
    if (!chosen.length) chosen = MOBILE_DEFAULT.slice();

    var anchor = tables[0].closest('.table-wrapper') || tables[0];
    anchor.parentNode.insertBefore(buildToolbar(tables, chosen, available), anchor);

    applyChoice(tables, chosen);

    if (creditsUrl) {
      var credits = document.createElement('a');
      credits.href = creditsUrl;
      credits.textContent = 'Japanese pronunciation · Audio credits';
      var last = Array.from(document.querySelectorAll('.main-content .vocab-table')).pop();
      (last.closest('.table-wrapper') || last).after(credits);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
