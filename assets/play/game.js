'use strict'
const $ = selector => document.querySelector(selector)
const topic = $('#topic'), language = $('#language'), heading = $('#question')
const choices = $('#choices'), statusLine = $('[role=status]'), actions = $('#actions')
const belt = $('#belt'), technique = $('#technique'), timeline = $('#timeline')
const terms = [], grades = new Map()
const modes = ['explore','study','moves','words','belts']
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
const library = Object.keys(poses).map(name=>terms.find(t=>t.cells[0]===name)).filter(Boolean)
const collection = $('#collection')
const lessons = new Map([['',library.map(({cells})=>({cells,clips:[poses[cells[0]]]}))]])
for (const [title,grade] of grades) {
  const rows = grade.rows.map(({cells})=>({
    cells, clips:cells[0].split('→').map(name=>syllabusClips[name.trim()])
  })).filter(row=>row.clips.every(Boolean))
  if (!rows.length) continue
  lessons.set(title,rows)
  collection.add(new Option(title,title))
}

let clipIndex=0, activeMove
function chooseCollection(title,entry) {
  collection.value=title
  const rows=lessons.get(title)
  technique.replaceChildren()
  for (const {cells} of rows) technique.add(new Option(cells[0],cells[0]))
  if (entry && rows.some(row=>row.cells[0]===entry)) technique.value=entry
  clipIndex=0
  $('#count').textContent=rows.length+(title?' illustrated entries':' movements')
  $('#source').hidden=!title
  if (title) $('#source').href=grades.get(title).url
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
  for (const id of modes) {
    $('#'+id).setAttribute('aria-pressed',id===mode)
  }
  topic.hidden = !['words','study'].includes(mode)
  $('#grading').hidden = mode!=='belts'
  $('#browse').hidden = mode!=='explore'
  $('#library').hidden = mode!=='explore'
  $('#round').hidden = mode==='explore'
  document.body.dataset.mode = mode
  $('#record').textContent = ''
  if (mode==='explore') return explore()
  if (mode==='belts') {
    const grade = grades.get(belt.value)
    pool = grade.rows
    $('#syllabus').href = grade.url
    document.body.style.setProperty('--belt',
      ['#b52f20','#ecc338','#e97818','#247049','#2362a6','#75472d'][Math.min(5,belt.selectedIndex)])
  } else {
    pool = mode==='moves' ? library : terms.filter(t=>!topic.value || t.title===topic.value)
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
    ['wado-play',mode,mode==='moves'?'':mode==='belts'?belt.value:topic.value,language.value,deck.length].join('/')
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

function showCard(main,small,move,clip=poses[move],sequence=false) {
  activeMove=clip
  movement = move
  stop()
  $('#animation').hidden = !!main
  $('#card').hidden = !main
  $('#card').textContent = main
  if (small) {
    const label = document.createElement('small')
    label.textContent = small
    $('#card').prepend(label)
  }
  if (move) {
    timeline.max = activeMove.frames.length-1
    seek(activeMove.peak||2)
    if (sequence) play(false,true)
    else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play()
  }
}

function render() {
  $('#reviewClips').replaceChildren()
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
  const next = () => {
    index++
    render()
    heading.focus({preventScroll:true})
    if ($('.scene').getBoundingClientRect().top<0) $('.scene').scrollIntoView()
  }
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
  else if (mode==='belts') showCard(meaning,belt.value)
  else showCard(name,kanji)
  heading.textContent = moves?'Which technique is this?':
    mode==='belts'?'Which syllabus entry matches?':'What does it mean?'
  const byName = moves || mode==='belts'
  const answer = byName?name:meaning
  // A single punch can be named for either its height or its leading side.
  const related = [
    ['Gyaku-zuki','Oi-zuki','Kizami-zuki','Jōdan-zuki','Chūdan-zuki','Gedan-zuki'],
    ['Mae-geri','Mae-ashi-geri'], ['Yōi','Hachiji-dachi']
  ]
  const ambiguous = other=>moves && related.some(group=>group.includes(name)&&group.includes(other))
  const alternatives = new Set(pool.filter(term=>term.cells[0]!==name && !ambiguous(term.cells[0]) &&
    (mode!=='belts' || term.cells[language.value]!==meaning))
    .map(term=>term.cells[byName?0:language.value]))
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
      if (mode==='belts') {
        const lesson=lessons.get(belt.value)?.find(row=>row.cells[0]===name)
        lesson?.clips.forEach((clip,i)=>{
          const part=name.split('→')[i].trim()
          button($('#reviewClips'),'Watch '+part,()=>{
            showCard('','',part,clip)
            if ($('.scene').getBoundingClientRect().top<0) $('.scene').scrollIntoView()
          })
        })
      }
      button(actions,nextLabel,next).focus()
    })
  }
}

let frame, position=0, paused=false, sequencePlaying=false, resumeSequence=false
function stop() {
  cancelAnimationFrame(frame)
  sequencePlaying=false
  resumeSequence=false
  $('#playAll').textContent='Play sequence'
  frame = null
  paused = false
  $('#replay').textContent = 'Play'
}

function translated(cue) {
  const values = translations[cue]
  if (!values || language.value==='1') return cue
  return values[language.value==='2'?0:1]
}

function seek(time) {
  position = time
  timeline.value = time
  draw(activeMove,time)
  const stage = Math.round(time)
  timeline.setAttribute('aria-valuetext','Stage '+(stage+1)+' of '+(+timeline.max+1))
  if (mode==='explore') {
    Array.from($('#steps').children).forEach((node,i)=>node.setAttribute('aria-pressed',i===stage))
    canvas.setAttribute('aria-label',movement+' · '+translated(activeMove.cues[stage]))
  } else canvas.setAttribute('aria-label','Karate movement')
}

function play(resume=false,sequence=false) {
  stop()
  sequencePlaying=sequence
  if (sequence) $('#playAll').textContent='Stop sequence'
  const end = +timeline.max
  const current = Math.floor(position)
  const fraction = position-current
  // Invert the easing curve so a speed change resumes at the same pose.
  const initial = resume && position<end ?
    current + .72*Math.acos(1-2*fraction)/Math.PI : 0
  const start = performance.now()
  $('#replay').textContent = 'Pause'
  function tick(now) {
    const time = initial+Math.max(0,now-start)/(slow?2400:1200)
    const phase = Math.floor(time)
    // Hold each key pose briefly so the viewer can inspect the joint position.
    const fraction = Math.min(1,(time-phase)/.72)
    const t = phase+(1-Math.cos(fraction*Math.PI))/2
    seek(Math.min(end,t))
    if (time<end+.45) frame=requestAnimationFrame(tick)
    else if (sequence && clipIndex+1<$('#clips').children.length) {
      clipIndex++
      explore(true)
    } else {
      stop()
      $('#replay').textContent = 'Replay'
      // Keep the distinguishing pose visible after the full sequence.
      seek(activeMove.peak||2)
    }
  }
  tick(start)
}

function explore(sequence=false) {
  const {cells,clips} = lessons.get(collection.value)[technique.selectedIndex]
  const move = clips[clipIndex]
  const part = column=>cells[column].split('→')[clipIndex]?.trim() || cells[column]
  const multi=clips.length>1
  $('#sequence').hidden=!multi
  $('#sequenceName').textContent='Clip '+(clipIndex+1)+' / '+clips.length
  $('#clips').replaceChildren()
  if (multi) {
    clips.forEach((clip,i)=>{
      const item=button($('#clips'),(i+1)+' · '+cells[0].split('→')[i].trim(),()=>{
        clipIndex=i
        explore()
        $('#clips').children[i].focus({preventScroll:true})
      })
      item.setAttribute('aria-pressed',i===clipIndex)
    })
  }
  if (multi) {
    const row=$('#clips'), current=row.children[clipIndex]
    row.scrollLeft=current.getBoundingClientRect().left-row.getBoundingClientRect().left+row.scrollLeft
  }
  $('#translation').textContent = part(language.value)+' · '+part(3)
  $('#steps').lang = ({1:'en',2:'sv',4:'zh'})[language.value]
  $('#steps').replaceChildren()
  move.cues.forEach((cue,i)=>button($('#steps'),translated(cue),()=>{stop();seek(i)}))
  $('#practice').textContent=collection.value?'Try belt challenge →':'Test yourself →'
  showCard('','',part(0),move,sequence)
}

timeline.oninput = () => {
  stop()
  seek(+timeline.value)
  paused = position<+timeline.max && position>0
  if (paused) $('#replay').textContent = 'Resume'
}
$('#replay').onclick = () => {
  if (frame) {
    const wasSequence=sequencePlaying
    stop()
    resumeSequence=wasSequence
    paused = true
    $('#replay').textContent = 'Resume'
  } else play(paused,resumeSequence)
}
$('#speed').onclick = () => {
  slow = !slow
  $('#speed').setAttribute('aria-pressed',slow)
  if (frame) play(true,sequencePlaying)
}
for (const id of modes) {
  $('#'+id).onclick = () => { if (id!==mode) start(id) }
}
function cycle(delta) {
  clipIndex=0
  const size=technique.length
  technique.selectedIndex = (technique.selectedIndex+delta+size)%size
  explore()
}
$('#playAll').onclick=()=>{
  if (sequencePlaying) return stop()
  clipIndex=0
  explore(true)
}
$('#prev').onclick = ()=>cycle(-1)
$('#next').onclick = ()=>cycle(1)
$('#practice').onclick = ()=>{
  if (collection.value) belt.value=collection.value
  start(collection.value?'belts':'moves')
}
collection.onchange = ()=>{
  chooseCollection(collection.value)
  explore()
}
technique.onchange = ()=>{clipIndex=0;explore()}
topic.onchange = belt.onchange = language.onchange = () => start(mode)
const params = new URLSearchParams(location.search)
const explorerGrade = [...grades.keys()].find(title=>title.startsWith(params.get('grade')+' Kyu'))
const collectionTitle = explorerGrade||''
const combinations = lessons.get(collectionTitle).filter(row=>row.clips.length>1)
const sequence = combinations[Number(params.get('combination'))-1]
chooseCollection(collectionTitle,sequence?.cells[0]||params.get('move'))
const requestedGrade = params.get('kyu')
const selectedGrade = [...grades.keys()].find(title=>title.startsWith(requestedGrade+' Kyu'))
if (selectedGrade) belt.value = selectedGrade
start(selectedGrade?'belts':'explore')
