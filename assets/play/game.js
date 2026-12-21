'use strict'
const $ = selector => document.querySelector(selector)
const topic = $('#topic'), language = $('#language'), heading = $('#question')
const choices = $('#choices'), statusLine = $('[role=status]'), actions = $('#actions')
const belt = $('#belt')
const terms = [], grades = new Map()
const modes = [...Object.keys(collections),'study','words','belts']
for (const template of document.querySelectorAll('template[data-topic], template[data-belt]')) {
  const title = template.dataset.topic || template.dataset.belt
  const rows = []
  for (const row of template.content.querySelectorAll('tbody tr')) {
    const cells = Array.from(row.cells, cell => cell.textContent.replace(/\s*\[M\]/g,'').trim())
    if (cells.length === 5 && cells.every(Boolean)) rows.push({title,cells})
  }
  if (template.dataset.belt) {
    grades.set(title,{rows,url:template.dataset.url})
    belt.add(new Option(title,title))
  } else {
    topic.add(new Option(title,title))
    terms.push(...rows)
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

let mode, pool, deck, index, score, missed, bestKey
function start(next, review=false, quiz=false) {
  stopAudio()
  mode=next
  training=quiz
  const learning=Object.hasOwn(collections,mode)
  for(const id of modes) $('#'+id).setAttribute('aria-pressed',id===mode)
  topic.hidden=!['words','study'].includes(mode)
  $('#grading').hidden=mode!=='belts'
  $('#library').hidden=!learning || training
  $('#round').hidden=learning && !training
  $('#lessonTools').hidden=!learning
  $('#groups').hidden=training
  $('#back').hidden=!training
  document.body.dataset.mode=mode
  $('#record').textContent=''
  if(learning && !training) return openLesson(mode)
  if (mode==='belts') {
    const grade = grades.get(belt.value)
    pool = grade.rows
    $('#syllabus').href = grade.url
    document.body.style.setProperty('--belt',
      ['#b52f20','#ecc338','#e97818','#247049','#2362a6','#75472d'][Math.min(5,belt.selectedIndex)])
  } else {
    pool = training ? lessonRows() : terms.filter(t=>!topic.value || t.title===topic.value)
  }
  deck = shuffled(review ? missed : pool)
  if (mode!=='study') {
    // Keep distinct kanji (e.g. 型 and 肩) but ask each written prompt only once.
    const prompts = new Map(deck.map(term=>[term.cells[0]+term.cells[3],term]))
    deck = [...prompts.values()].slice(0,10)
  }
  index = score = 0
  missed = []
  bestKey = review || mode==='study' ? null :
    ['wado-play',mode,training?group:mode==='belts'?belt.value:topic.value,language.value,deck.length].join('/')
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

function showCard(main,small) {
  models.hidden=true
  $('#diagram').hidden=true
  $('#card').hidden=false
  $('#card').textContent=main
  if(small) {
    const label=document.createElement('small')
    label.textContent=small
    $('#card').prepend(label)
  }
}

function render() {
  stopAudio()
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
    if (missed.length) button(actions,'Review mistakes',()=>start(mode,true,training))
    button(actions,'Start again',()=>start(mode,false,training))
    return
  }
  const {cells} = deck[index]
  const [name,,,kanji] = cells
  const meaning = cells[language.value]
  const next = () => {
    index++
    render()
    heading.focus({preventScroll:true})
    if ($('.scene').getBoundingClientRect().top<0) $('.scene').scrollIntoView()
  }
  const nextLabel = index===deck.length-1?'Finish':'Next →'
  if (study) {
    showCard(name,kanji)
    prepareAudio(name)
    heading.textContent = 'What does it mean?'
    if (index) button(actions,'← Previous',()=>{index--;render()})
    button(actions,'Reveal',event=>{
      heading.textContent = meaning
      event.currentTarget.remove()
      button(actions,nextLabel,next).focus({preventScroll:true})
    })
    return
  }
  const listen=mode==='listen', body=mode==='body', builder=mode==='builder'
  heading.textContent = ({
    listen:'What did you hear?', body:'Find '+name+' · '+kanji, builder:meaning,
    explore:'Which term matches the picture?', belts:'Which syllabus entry matches?',
    words:'What does it mean?'
  })[mode]
  if(listen) {
    showCard('♪','Listen in Japanese')
    prepareAudio(name,true)
  } else if(training) illustrate(name,check)
  else if(mode==='belts') showCard(meaning,belt.value)
  else {
    showCard(name,kanji)
    prepareAudio(name)
  }
  const byName=mode!=='words' && !listen
  const optionFor=term=>builder?term.cells[0].split('-')[0]:term.cells[byName?0:language.value]
  const answer=optionFor(deck[index])
  const alternatives=new Set(pool.filter(term=>term.cells[0]!==name &&
    (mode!=='belts' || term.cells[language.value]!==meaning)).map(optionFor))
  alternatives.delete(answer)
  if(!body) {
    for(const option of shuffled([answer,...shuffled(alternatives).slice(0,3)])) {
      button(choices,option,()=>check(option))
    }
  }
  function check(option) {
    const correct=option===answer
    if(correct) score++
    else missed.push(deck[index])
    for(const item of document.querySelectorAll(body?'#diagram button':'#choices button')) {
      item.disabled=true
      const value=item.dataset.name||item.textContent
      if(value===answer) item.classList.add('correct')
      else if(value===option) item.classList.add('wrong')
    }
    statusLine.textContent=(correct?'Correct! ':'Answer: ')+name+' · '+kanji+' · '+meaning
    $('#stats').textContent='Question '+(index+1)+' / '+deck.length+' · '+score+' correct'
    button(actions,nextLabel,next).focus()
  }
}

$('#back').onclick=()=>start(mode)
for(const id of modes) {
  $('#'+id).onclick=()=>{if(id!==mode || training) start(id)}
}
topic.onchange = belt.onchange = () => start(mode)
language.onchange = () => start(mode,false,training)
window.addEventListener('pagehide',()=>player.pause())
const requestedGrade = new URLSearchParams(location.search).get('kyu')
const selectedGrade = [...grades.keys()].find(title=>title.startsWith(requestedGrade+' Kyu'))
if (selectedGrade) belt.value = selectedGrade
start(selectedGrade?'belts':'explore')
