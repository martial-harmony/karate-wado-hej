'use strict'

// Lessons reference the glossary by rōmaji. Only the readings, word parts
// and diagram-specific notes live here.
const readings = {
  Jōdan:'じょうだん', Chūdan:'ちゅうだん', Gedan:'げだん',
  Mae:'まえ', Ushiro:'うしろ', Hidari:'ひだり', Migi:'みぎ', Yoko:'よこ',
  'Mae e':'まえへ', 'Ushiro e':'うしろへ', Mawatte:'まわって',
  Atama:'あたま', Kao:'かお', Kubi:'くび', Kata:'かた', Mune:'むね', Hiji:'ひじ',
  Hara:'はら', Tekubi:'てくび', Te:'て', Koshi:'こし', Hiza:'ひざ', Ashi:'あし', Kakato:'かかと',
  Karategi:'からてぎ', Obi:'おび', Ken:'けん', Kaishō:'かいしょう', Seiken:'せいけん',
  'Shuto-uchi':'しゅとううち', 'Heikō-dachi':'へいこうだち', 'Hachiji-dachi':'はちじだち',
  'Musubi-dachi':'むすびだち', 'Heisoku-dachi':'へいそくだち', 'Zenkutsu-dachi':'ぜんくつだち',
  'Mae-geri':'まえげり', 'Ushiro-geri':'うしろげり', 'Yoko-geri':'よこげり',
  'Mawashi-geri':'まわしげり', 'Hiza-geri':'ひざげり',
  'Jōdan-zuki':'じょうだんづき', 'Chūdan-zuki':'ちゅうだんづき', 'Gedan-zuki':'げだんづき',
  'Gyaku-zuki':'ぎゃくづき', 'Choku-zuki':'ちょくづき', 'Oi-zuki':'おいづき',
  'Age-uke':'あげうけ', 'Soto-uke':'そとうけ', 'Uchi-uke':'うちうけ',
  'Hiji-uke':'ひじうけ', 'Hiza-uke':'ひざうけ', 'Morote-uke':'もろてうけ',
  Rei:'れい', Hajime:'はじめ', Yame:'やめ', Seiretsu:'せいれつ', Yōi:'ようい',
  Naore:'なおれ', Yasume:'やすめ', Matte:'まって', Kiritsu:'きりつ', Seiza:'せいざ',
  Shōmen:'しょうめん', Kiotsuke:'きをつけ', Dōjō:'どうじょう', Karate:'からて',
  Sensei:'せんせい', Tsuki:'つき', Uke:'うけ', 'Keri / Geri':'けり、げり'
}
const directions=['Mae','Ushiro','Hidari','Migi','Yoko']
const commands=['Rei','Hajime','Yame','Seiretsu','Yōi','Naore','Yasume','Matte','Kiritsu','Seiza','Shōmen','Kiotsuke','Mawatte']
const collections = {
  explore:{
    'Target levels':Object.keys(levels),
    Directions:directions,
    Stances:Object.keys(stances),
    Footwork:['Mae e','Ushiro e'],
    Hands:['Ken','Kaishō','Seiken','Shuto-uchi','Tekubi'],
    Equipment:['Karategi','Obi']
  },
  body:{
    Front:Object.keys(landmarks).filter(n=>n!=='Kakato'),
    Back:Object.keys(landmarks).filter(n=>!['Kao','Mune','Hara','Hiza'].includes(n))
  },
  builder:{
    Kicks:['Mae-geri','Yoko-geri','Ushiro-geri','Mawashi-geri','Hiza-geri'],
    Punches:['Jōdan-zuki','Chūdan-zuki','Gedan-zuki','Gyaku-zuki','Choku-zuki','Oi-zuki'],
    Blocks:['Age-uke','Soto-uke','Uchi-uke','Hiji-uke','Hiza-uke','Morote-uke']
  }
}
collections.listen = {'Dojo commands':commands,'Directions & levels':[...directions,...Object.keys(levels)],
  Techniques:Object.values(collections.builder).flat(),'Body parts':Object.keys(landmarks)}

const gloss = {
  Mae:['Front','Framåt','前'], Yoko:['Side','Sida','侧'], Ushiro:['Back','Bakåt','后'],
  Mawashi:['Round','Runt','回旋'], Hiza:['Knee','Knä','膝'], Hiji:['Elbow','Armbåge','肘'],
  Jōdan:['Upper level','Övre nivå','上段'], Chūdan:['Middle level','Mellannivå','中段'],
  Gedan:['Lower level','Nedre nivå','下段'], Gyaku:['Reverse','Omvänd','逆'],
  Choku:['Straight','Rak','直'], Oi:['Following','Följande','追随'],
  Age:['Rising','Uppåtgående','上升'], Soto:['Outside','Utsida','外'], Uchi:['Inside','Insida','内'],
  Morote:['Both hands','Båda händerna','双手'], geri:['Kick','Spark','踢'],
  zuki:['Punch','Slag','冲拳'], uke:['Block','Blockering','格挡']
}
const suffixes = {geri:'蹴り',zuki:'突き',uke:'受け'}
const notes = {
  'Heikō-dachi':['Both feet point forward, parallel to one another. Compare Heisoku-dachi.',
    'Fötterna är parallella och pekar framåt. Jämför med Heisoku-dachi.','双脚平行，脚尖向前。与闭足立比较。'],
  'Heisoku-dachi':['The heels and toes come together. Compare the gap in Heikō-dachi.',
    'Hälar och tår hålls ihop. Jämför med avståndet i Heikō-dachi.','脚跟和脚尖都并拢。比较平行立的两脚间距。'],
  'Musubi-dachi':['Heels together, toes apart. Compare Heisoku-dachi.',
    'Hälarna ihop och tårna isär. Jämför med Heisoku-dachi.','脚跟并拢，脚尖分开。与闭足立比较。'],
  'Hachiji-dachi':['The feet are apart and the toes turn out slightly. Compare Heikō-dachi.',
    'Fötterna är isär och tårna pekar lätt utåt. Jämför med Heikō-dachi.','双脚分开，脚尖稍向外。与平行立比较。'],
  'Zenkutsu-dachi':['One foot is forward. The arrow shows the facing direction, not a step.',
    'En fot står framför den andra. Pilen visar riktningen du är vänd mot.','一脚在前。箭头表示面朝的方向，不表示迈步。'],
  'Jōdan':['Look at the head and face. Compare Jōdan-zuki in Word builder.',
    'Titta på huvudet och ansiktet. Jämför med Jōdan-zuki i Word builder.','注意头部和面部。在 Word builder 中比较上段突き。'],
  'Chūdan':['Look at the torso. Compare Chūdan-zuki in Word builder.',
    'Titta på bålen. Jämför med Chūdan-zuki i Word builder.','注意躯干。在 Word builder 中比较中段突き。'],
  'Gedan':['The lower area begins around the lower abdomen. The exact height depends on the technique.',
    'Det nedre området börjar vid nedre delen av magen. Exakt höjd beror på tekniken.','下段大致从下腹部开始，具体高度随技术而异。'],
  Seiken:['The mark shows the first two knuckles of the fist.',
    'Markeringen visar pek- och långfingrets knogar.','标记处为食指和中指的指关节。'],
  'Shuto-uchi':['The mark shows the little-finger edge of the hand.',
    'Markeringen visar handkanten på lillfingersidan.','标记处为小指一侧的手掌外缘。'],
  'Target levels':['The shaded band shows an approximate height. Compare all three levels.',
    'Det färgade fältet visar ungefärlig höjd. Jämför de tre nivåerna.','色带表示大致高度。可比较三个高度。'],
  Directions:['Look down at your own feet. The red arrows show the direction.',
    'Se ner på dina egna fötter. Röda pilar visar riktningen.','从自己的视角俯视双脚。红色箭头表示方向。'],
  Stances:['Viewed from above, facing the arrow. Compare the spacing and toe directions.',
    'Sett uppifrån, vänd mot pilen. Jämför avståndet och tårnas riktning.','俯视图，面向箭头。比较两脚的间距和脚尖朝向。'],
  Footwork:['Move from the pale prints to the dark ones. Only the direction is shown.',
    'Från de ljusa avtrycken till de mörka. Bara riktningen visas.','从浅色脚印移向深色脚印。仅表示移动方向。'],
  Hands:['Compare the hand shape and the highlighted area, where shown.',
    'Jämför handens form och det markerade området.','比较手形和图中标出的部位。'],
  Equipment:['Find the highlighted item on the uniform.','Hitta den markerade delen av dräkten.','找出图中标出的服饰。'],
  body:['Select a label to explore the body. Switch views to see different landmarks.',
    'Välj ett namn för att utforska kroppen. Byt vy för att se fler kroppsdelar.','选择标签学习身体部位。切换视角查看更多部位。'],
  Kicks:['Keri often becomes geri in a compound. Hiza-geri is usually translated as a knee strike.',
    'Keri blir ofta geri i sammansättningar. Hiza-geri betyder knäslag.','Keri 在复合词中常读作 geri。Hiza-geri 通常译为膝击。'],
  Punches:['Tsuki often becomes zuki after another word. Compare the three height terms.',
    'Tsuki blir ofta zuki efter ett annat ord. Jämför de tre höjderna.','Tsuki 在复合词中常读作 zuki。比较三个高度词。'],
  Blocks:['Uke means receiving or blocking. Compare which part of the word changes.',
    'Uke betyder mottagning eller blockering. Jämför vilken del av ordet som ändras.','Uke 表示接挡或格挡。比较词中变化的部分。'],
  listen:['Listen at normal or slow speed. Then try matching the sound to a meaning.',
    'Lyssna i normal eller långsam takt. Försök sedan hitta rätt betydelse.','用正常或慢速听发音，然后试着选出对应的意思。']
}
function local(values) {
  return values[{'1':0,'2':1,'4':2}[language.value]]
}
function wordParts(name) {
  const [first,last]=name.split('-')
  const end=suffixes[last]
  const start=lookup(name).cells[3].slice(0,-end.length)
  return [[first,start],[last,end]]
}

let lesson, group, current, training=false
const positions = {}
function lookup(name) {
  // Kata also means form, and Ashi can denote a leg or a foot.
  const glyph={Kata:'肩',Ashi:'足'}[name]
  const row=terms.find(({cells:c})=>c[0]===name && (!glyph || c[3]===glyph) &&
    (name!=='Ashi' || c[1]==='Foot'))
  if(!row) throw Error('Missing glossary entry: '+name)
  return row
}
function lessonRows() {
  return collections[lesson][group].map(lookup)
}
function openLesson(id) {
  lesson=id
  const saved=positions[id]||{}
  group=saved.group || Object.keys(collections[id])[0]
  current=saved.current || collections[id][group][0]
  $('#groups').replaceChildren()
  for (const key of Object.keys(collections[id])) {
    button($('#groups'),key,()=>{
      group=key
      if(id!=='body' || !collections[id][group].includes(current)) {
        current=collections[id][group][0]
      }
      showLesson()
    })
  }
  showLesson()
}
function choose(name) {
  current=name
  showLesson()
}
function showLesson() {
  positions[lesson]={group,current}
  const items=collections[lesson][group]
  const term=$('#term')
  term.replaceChildren(...items.map(name=>new Option(name,name)))
  term.value=current
  term.onchange=()=>choose(term.value)
  for(const node of $('#groups').children) node.setAttribute('aria-pressed',node.textContent===group)
  const cycle=delta=>choose(items[(items.indexOf(current)+delta+items.length)%items.length])
  $('#prev').onclick=()=>cycle(-1)
  $('#next').onclick=()=>cycle(1)
  const {cells}=lookup(current)
  $('#definition').replaceChildren()
  const jp=document.createElement('span')
  jp.lang='ja'
  jp.textContent=cells[3]
  const meaning=document.createElement('h2')
  meaning.textContent=lesson==='explore' && levels[current]?local(gloss[current]):cells[language.value]
  $('#definition').append(jp,meaning)
  $('#note').textContent=local(notes[current] || notes[lesson] || notes[group])
  $('#parts').replaceChildren()
  $('#practice').replaceChildren()
  button($('#practice'),{body:'Find the body part',listen:'Listening quiz',builder:'Complete the word',
    explore:'Picture quiz'}[lesson],()=>start(lesson,false,true))
  if(lesson==='builder') {
    for(const name of items) {
      const part=button($('#parts'),name.split('-')[0],()=>choose(name))
      part.setAttribute('aria-pressed',name===current)
    }
  }
  if(lesson==='listen') showCard(current,readings[current])
  else illustrate(current)
  prepareAudio(current)
}

const models=document.querySelector('#models')
const modelButtons=[...models.querySelectorAll('button')]
const preferenceKey='wado-play/model'
let model=modelButtons[0]
try {
  const saved=localStorage.getItem(preferenceKey)
  model=modelButtons.find(b=>b.dataset.model===saved) || model
} catch { /* Model selection also works without storage. */ }

function illustrate(name,answer) {
  models.hidden=true
  $('#card').hidden=true
  const scene=$('#diagram')
  scene.hidden=false
  scene.replaceChildren()
  if(lesson==='builder') {
    const words=document.createElement('div')
    words.className='compound'
    for(const [part,jp] of wordParts(name)) {
      const box=document.createElement('div')
      const missing=training && words.childElementCount===0
      box.innerHTML=`<span lang="ja">${missing?'□':jp}</span><b>${missing?'?':part}</b><small>${missing?'…':local(gloss[part])}</small>`
      words.append(box)
    }
    scene.append(words)
    return
  }
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 480 400')
  svg.setAttribute('aria-hidden','true')
  scene.append(svg)
  if(group==='Directions'||group==='Stances'||group==='Footwork'||group==='Hands') {
    svg.innerHTML=group==='Directions'?compass(name):group==='Hands'?hand(name):footprints(name)
    return
  }

  models.hidden=false
  const portrait=document.createElement('img')
  portrait.className='portrait'
  scene.prepend(portrait)
  const labels=[]
  if(lesson==='body'||(!training && group==='Target levels')) {
    for(const label of collections[lesson][group]) {
      const active=!training && label===name
      const [,,right,top]=lesson==='body'?landmarks[label]:
        [null,null,1,(levels[label][0]+levels[label][1])/2]
      labels.push({label,active,right,top})
      const text=training?lookup(label).cells[language.value]:label
      const node=button(scene,text,()=>{
        if(training) return answer(label)
        choose(label)
        $('#diagram [aria-pressed=true]').focus({preventScroll:true})
      })
      node.className='pin'
      node.style.left=(right?87:13)+'%'
      node.style.top=top/4+'%'
      node.dataset.name=label
      if(!training) node.setAttribute('aria-pressed',active)
    }
  }
  // Redraw just the image and overlay. Quiz choices, feedback, focus and
  // the selected term stay intact even after an answer has been locked.
  function drawModel() {
    const male=model.dataset.model==='male'
    const view=group==='Back'?'back':'front'
    for(const b of modelButtons) b.setAttribute('aria-pressed',b===model)
    const source=model.dataset[view]
    portrait.onerror=()=>{
      portrait.onerror=null
      portrait.src=source.replace(/\.webp(?=\?|$)/i,'.jpg')
    }
    portrait.src=source
    portrait.alt=model.textContent+' karateka, '+view+' view'
    let art=''
    if(group==='Target levels') art=levelBand(name,male)
    if(group==='Equipment') art=equipment(name,male)
    for(const {label,active,right,top} of labels) {
      const [x,y]=lesson==='body'?landmarks[label][male?1:0]:[336,top]
      const end=right?363:117
      const line=`M${x} ${y}L${right?339:141} ${top}H${end}`
      const color=active?red:ink
      art+=path(line,'none','white',active?5:3)+path(line,'none',color,active?3:1.5)+
        dot(x,y,active?7:4.5,'white')+dot(x,y,active?5.5:3.5,color)
    }
    svg.innerHTML=art
  }
  for(const b of modelButtons) b.onclick=()=>{
    model=b
    try { localStorage.setItem(preferenceKey,b.dataset.model) } catch { /* Session only. */ }
    drawModel()
  }
  drawModel()
}

// One reusable media element for both speed controls and the listening quiz.
// A changed term invalidates pending play() results from the previous clip.
const player=document.querySelector('#pronunciation')
let playback=0
function clipURL(name) {
  const slug=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]+/g,'-')
  return player.dataset.base+slug+'.mp3'
}
function stopAudio() {
  playback++
  player.pause()
  player.onended=null
  $('#audio').hidden=true
  $('#voiceInfo').textContent=''
}
function prepareAudio(name,quiz=false) {
  stopAudio()
  const kana=readings[name]
  if(!kana) return
  const info=$('#voiceInfo')
  const url=clipURL(name)
  $('#audio').hidden=false
  $('#reading').hidden=!quiz
  $('#reading').onclick=()=>{
    showCard(name,kana)
    $('#reading').hidden=true
    heading.textContent='What does it mean?'
  }
  const ready='Japanese · MP3'
  info.textContent=ready
  async function playClip(rate) {
    const request=++playback
    player.pause()
    info.textContent='Loading…'
    try {
      if(player.getAttribute('src')!==url || player.error) player.src=url
      else if(player.readyState) player.currentTime=0
      player.defaultPlaybackRate=rate
      player.playbackRate=rate
      player.onended=()=>{info.textContent=ready}
      // Call play directly in the tap handler, before any asynchronous work.
      await player.play()
      if(request===playback && !player.ended) info.textContent=rate===1?'Playing':'Playing slowly'
    } catch(error) {
      if(request!==playback) return
      info.textContent=error.name==='NotAllowedError'?'Tap Listen to play the audio.':
        'Audio unavailable. Tap Listen to retry.'+(quiz?' Or show the reading.':' · '+kana)
    }
  }
  $('#say').onclick=()=>playClip(1)
  $('#slow').onclick=()=>playClip(.7)
  if(quiz) playClip(1)
}
