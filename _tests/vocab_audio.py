"""Check rendered glossary and grading pages against a static Jekyll site."""
import os
import re
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright


def vocabulary_pages():
    root = Path(__file__).resolve().parents[1] / 'docs/basics'
    yield 'docs/basics/kyu-grading/'
    for folder in ('karate-vocabulary', 'kyu-grading'):
        for path in sorted((root / folder).glob('*.md')):
            yield re.search(r'^permalink: /(.+)$', path.read_text(), re.M)[1]


def verify(browser, root):
    page = browser.new_page(viewport={'width': 375, 'height': 812},
                            is_mobile=True, has_touch=True)
    errors, requests, clips = [], [], set()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: requests.append(req.url) if '.mp3' in req.url else None)
    pages = list(vocabulary_pages())
    buttons = 0
    for path in pages:
        page.goto(urljoin(root, path))
        names = page.evaluate("""() => {
          const rows = [...document.querySelectorAll('.main-content table tbody tr')]
          if (!rows.length) throw Error('missing tables')
          return rows.flatMap(row => {
            const buttons = [...row.querySelectorAll('.vocab-speak')]
            if (buttons.length !== (row.cells.length === 3 ? 2 : 1)) throw Error(row.innerText)
            return buttons.map(b => {
              if (!b.offsetWidth || !b.getAttribute('aria-label')) throw Error('hidden speaker')
              return b.dataset.clip
            })
          })
        }""")
        buttons += len(names)
        clips.update(names)
        assert page.evaluate('document.body.scrollWidth <= innerWidth'), path
    assert not requests, 'Audio requested before first tap'
    page.goto(urljoin(root, 'docs/basics/karate-vocabulary/dojo-and-class/'))
    page.tap('.vocab-speed')
    page.tap('input[value=Romaji]')
    page.tap('td[data-label=English] .vocab-speak')
    page.wait_for_function("document.querySelector('.vocab-speak.is-playing')")
    page.tap('.vocab-speak.is-playing')
    assert page.locator('.is-playing').count() == 0
    assert any(url.endswith('/dojo.mp3') for url in requests)
    page.reload()
    assert page.locator('.vocab-speed').get_attribute('aria-pressed') == 'true'
    assert page.locator('td[data-label=English] .vocab-speak').first.is_visible()
    page.tap('input[value=Romaji]')
    page.set_viewport_size({'width': 1200, 'height': 900})
    page.goto(urljoin(root, 'docs/basics/karate-vocabulary/quick-reference/'))
    page.locator('.vocab-comparison .vocab-speak').first.focus()
    page.keyboard.press('Enter')
    page.wait_for_function("document.querySelector('.vocab-speak.is-playing')")
    page.wait_for_function("!document.querySelector('.vocab-speak.is-playing')")
    assert any(url.endswith('/kihon.mp3') for url in requests)
    assert not errors, errors
    # Request every unique clip from the deployed base path, including combinations.
    page.evaluate("""async paths => {
      const ctx = new AudioContext()
      try {
        for (const path of paths) {
          const response = await fetch(path)
          if(!response.ok) throw Error(path)
          const sound = await ctx.decodeAudioData(await response.arrayBuffer())
          if(sound.duration < .25 || !sound.getChannelData(0).some(x => Math.abs(x) > .05))
            throw Error(path)
        }
      } finally { await ctx.close() }
    }""", [urljoin(root, 'assets/audio/' + clip) for clip in sorted(clips)])
    print(f'Checked {len(pages)} pages, {buttons} speakers and {len(clips)} MP3 files')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        verify(browser, sys.argv[1].rstrip('/') + '/')
        browser.close()
