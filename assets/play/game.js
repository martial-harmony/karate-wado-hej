'use strict'
const $ = selector => document.querySelector(selector)
const topic = $('#topic'), language = $('#language'), heading = $('h2')
const choices = $('#choices'), statusLine = $('[role=status]'), actions = $('#actions')
const terms = []
for (const template of document.querySelectorAll('template[data-topic]')) {
  const title = template.dataset.topic
  topic.add(new Option(title,title))
  for (const row of template.content.querySelectorAll('tbody tr')) {
    const cells = Array.from(row.cells, cell => cell.textContent.trim())
    if (cells.length === 5 && cells.every(Boolean)) terms.push({title,cells})
  }
}

function shuffled(items) {
  const copy = [...items]
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]] = [copy[j],copy[i]]
  }
  return copy
}

function button(parent,label,click) {
  const node = document.createElement('button')
  node.textContent = label
  node.onclick = click
  parent.append(node)
  return node
}

let mode, pool, deck, index, score, slow=false, movement, missed, bestKey
function start(next, review=false) {
  mode = next
  for (const id of ['study','moves','words']) {
    $('#'+id).setAttribute('aria-pressed',id===mode)
  }
  topic.hidden = mode==='moves'
  pool = terms.filter(({title,cells}) => mode==='moves'
    ? Object.hasOwn(poses,cells[0]) : !topic.value || title===topic.value)
  deck = shuffled(review ? missed : pool)
  if (mode!=='study') {
    // Keep distinct kanji (e.g. 型 and 肩) but ask each written prompt only once.
    const prompts = new Map(deck.map(term=>[term.cells[0]+term.cells[3],term]))
    deck = [...prompts.values()].slice(0,10)
  }
  index = score = 0
  missed = []
  bestKey = review || mode==='study' ? null :
    ['wado-play',mode,mode==='moves'?'':topic.value,language.value,deck.length].join('/')
  record()
  render()
}

function record(save=false) {
  $('#record').textContent = ''
  if (!bestKey) return
  try {
    let best = Number(localStorage.getItem(bestKey))
    if (save && score>best) {
      best = score
      localStorage.setItem(bestKey,best)
    }
    if (best) $('#record').textContent = 'Best on this device · '+best+'/'+deck.length
  } catch { /* Practice also works with storage disabled. */ }
}

function showCard(main,small,move) {
  movement = move
  $('canvas').hidden = $('#controls').hidden = !!main
  $('#card').textContent = main
  if (small) {
    const label = document.createElement('small')
    label.textContent = small
    $('#card').prepend(label)
  }
  dojo(move,slow)
}

function render() {
  actions.replaceChildren()
  choices.replaceChildren()
  statusLine.textContent = ''
  const study = mode==='study'
  const done = index===deck.length
  $('#stats').textContent = done ? 'Round complete' :
    (study?'Card ':'Question ')+(index+1)+' / '+deck.length+(study?'':' · '+score+' correct')
  $('progress').max = deck.length
  $('progress').value = Math.min(index+1,deck.length)
  if (done) {
    record(true)
    showCard(study?'お疲れ様':score+' / '+deck.length)
    heading.textContent = study?'Deck complete':missed.length?'Keep practising':'Perfect round!'
    if (missed.length) button(actions,'Review mistakes',()=>start(mode,true))
    button(actions,'Start again',()=>start(mode))
    return
  }
  const {cells} = deck[index]
  const [name,,,kanji] = cells
  const meaning = cells[language.value]
  const next = () => { index++; render(); heading.focus({preventScroll:true}) }
  const nextLabel = index===deck.length-1?'Finish':'Next →'
  if (study) {
    showCard(name,kanji)
    heading.textContent = 'What does it mean?'
    if (index) button(actions,'← Previous',()=>{index--;render()})
    button(actions,'Reveal',event=>{
      heading.textContent = meaning
      if (Object.hasOwn(poses,name)) {
        showCard('','',name)
        statusLine.textContent = name+' · '+kanji
      }
      event.currentTarget.remove()
      button(actions,nextLabel,next).focus({preventScroll:true})
    })
    return
  }
  const moves = mode==='moves'
  if (moves) showCard('','',name)
  else showCard(name,kanji)
  heading.textContent = moves?'Which technique is this?':'What does it mean?'
  const answer = moves?name:meaning
  const alternatives = new Set(pool.filter(term=>term.cells[0]!==name)
    .map(term=>term.cells[moves?0:language.value]))
  alternatives.delete(answer)
  for (const option of shuffled([answer,...shuffled(alternatives).slice(0,3)])) {
    button(choices,option,()=>{
      const correct = option===answer
      if (correct) score++
      else missed.push(deck[index])
      for (const item of choices.children) {
        item.disabled = true
        if (item.textContent===answer) item.className='correct'
        else if (item.textContent===option) item.className='wrong'
      }
      statusLine.textContent = (correct?'Correct! ':'Answer: ')+name+' · '+kanji+' · '+meaning
      $('#stats').textContent = 'Question '+(index+1)+' / '+deck.length+' · '+score+' correct'
      button(actions,nextLabel,next).focus({preventScroll:true})
    })
  }
}

$('#replay').onclick = () => dojo(movement,slow,true)
$('#speed').onclick = () => {
  slow = !slow
  $('#speed').setAttribute('aria-pressed',slow)
  dojo(movement,slow,true)
}
for (const id of ['study','moves','words']) {
  $('#'+id).onclick = () => { if (id!==mode) start(id) }
}
topic.onchange = language.onchange = () => start(mode)
start('moves')
