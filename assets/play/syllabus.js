// The near arm starts on the rear-leg side. Highlight the matching ankle
// as well as the fist to show which side supplies the punch.
const guardCue='Start in guard.'
const upCue='Keep the hands up.'
const foldCue='Fold the leg before setting the foot down.'
const reversePunch = {
  frames:[{}, {...set,shoulder:[302,145]},
    {near:[435,147],far:[310,216],shoulder:[316,148]},{}],
  focus:'reverse',
  cues:[guardCue,pull,cue('Turn the rear shoulder forward. Punch opposite the leading foot.',
    'Vrid fram den bakre axeln. Slå med handen på motsatt sida mot främre foten.','后肩前转，用前脚对侧的手出拳。'),reset]
}
const lunge = {
  frames:[
    {hip:[189,246],shoulder:[192,136],back:[112,371],front:[253,371],near:[228,141],far:[275,119]},
    {hip:[254,223],shoulder:[258,113],back:[243,357],front:[253,371],near:[262,188],far:[365,121]},
    {hip:[333,249],shoulder:[350,141],back:[417,371],front:[253,371],near:[472,145],far:[348,210]},
    {hip:[333,249],shoulder:[339,139],back:[417,371],front:[253,371],near:[416,123],far:[377,145]}
  ],
  focus:['back','back','sameSide','near'],
  cues:[guardCue,cue('Bring the rear foot past the supporting leg.','För bakre foten förbi stödbenet.','后脚经支撑腿旁向前迈出。'),
    cue('Land the step and punch with the same side.','Sätt ner foten och slå med samma sidas hand.','落步时用同侧手出拳。'),reset]
}
const frontChamber={hip:[236,223],shoulder:[229,113],front:[271,267],frontAngle:52,
  near:[264,127],far:[312,104]}
const leadKick={
  frames:[{},frontChamber,{...frontChamber,shoulder:[215,116],front:[385,182],frontAngle:-39},frontChamber,{}],
  kickingLeg:'front',detail:'foot',focus:['front','frontKnee','front','frontKnee','front'],
  cues:[guardCue,cue('Raise the front knee without changing feet.','Lyft främre knät utan att byta fot.','不换步，提起前腿膝盖。'),
    cue('Kick with the leading leg. The rear foot stays planted.','Sparka med främre benet. Bakre foten står kvar.','前腿踢出，后脚保持支撑。'),foldCue,relax]
}
const turnCue=cue('Pivot on the supporting foot and lift the bent knee to the side.',
  'Vrid på stödfoten och lyft det böjda knät åt sidan.','支撑脚转动，屈膝向侧面抬起。')
const roundKick={
  frames:[{}, {...lifted,back:[316,237],backAngle:170},
    {...kick,shoulder:[297,122],near:[329,138],far:[379,107],back:[484,164],backAngle:-12},
    {...lifted,back:[316,237],backAngle:170},{}],
  path:'arc',focus:['back','backKnee','back','backKnee','back'],
  cues:[upCue,turnCue,cue('Turn the hip and swing the shin around. The inset shows the arc from above.',
    'Vrid höften och för underbenet i en båge. Bilden visar rörelsen ovanifrån.','转髋，小腿沿弧线踢出。小图为俯视图。'),foldCue,relax]
}
const sideKick={
  frames:[{}, {...lifted,back:[341,261],backAngle:25},
    {...kick,shoulder:[275,136],near:[308,141],far:[359,116],back:[496,205],backAngle:-83},
    {...lifted,back:[341,261],backAngle:25},{}],
  path:'side',focus:['back','backKnee','back','backKnee','back'],
  cues:[upCue,cue('Turn side-on and draw the knee across the body.',
    'Vänd sidan till och dra knät tvärs över kroppen.','侧身，屈膝收至身前。'),
    cue('Extend sideways with the heel leading. Turn the supporting toes away.',
      'Sträck ut åt sidan med hälen först. Vrid stödfotens tår bort från sparken.','脚跟领先向侧面伸腿，支撑脚脚尖转向反侧。'),foldCue,relax]
}
Object.assign(poses,{
  'Gyaku-zuki':reversePunch,
  'Oi-zuki':lunge,
  'Kizami-zuki':{
    frames:[{},{near:[341,123],far:[409,130]}, {shoulder:[317,149],near:[351,126],far:[465,116]},{}],
    focus:'lead',
    cues:[guardCue,cue('Keep the rear hand close to the face.','Håll bakre handen nära ansiktet.','后手护住面部。'),
      cue('Extend the leading fist without switching feet.','Sträck ut främre näven utan att byta fot.','不换步，前手出拳。'),reset]
  },
  'Mae-ashi-geri':leadKick,
  'Mawashi-geri':roundKick,
  'Yoko-geri':sideKick
})

// Only include syllabus rows where every component has an illustration.
// The student studies each component separately, with the original order preserved.
function levelVariant(move,ankle,description) {
  const frames=move.frames.slice(), cues=move.cues.slice()
  frames[2]={...frames[2],back:ankle}
  cues[2]=description
  return {...move,frames,cues}
}
const syllabusClips={
  'Junzuki':lunge,
  'Gyakuzuki Ch':reversePunch,
  'Maegeri Ch':poses['Mae-geri'],
  'Soto Uke Ch':poses['Soto-uke'],
  'Uchi Uke Ch':poses['Uchi-uke'],
  'Mawashigeri Ch':roundKick,
  'Mawashigeri J':levelVariant(roundKick,[443,106],
    cue('Follow the same curved path at the upper level.','Följ samma båge på övre nivå.','沿弧线向上段踢出。')),
  'Ushirogeri Ch':poses['Ushiro-geri'],
  'Ushirogeri G':levelVariant(poses['Ushiro-geri'],[111,291],
    cue('Extend the heel backward at the lower level.','Sträck hälen bakåt på låg nivå.','向后下方伸出脚跟。')),
  'Sokuto Ch':{...sideKick,cues:[upCue,sideKick.cues[1],
    cue('Extend the outer edge of the foot at the middle level.','För ut fotens ytterkant på mellannivå.','以脚外缘向中段踢出。'),foldCue,relax]}
}
function slideIn(clip) {
  const start={hip:[183,247],shoulder:[187,137],back:[111,371],front:[258,371],near:[222,141],far:[273,122]}
  const slide={hip:[239,220],shoulder:[244,110],back:[230,368],front:[258,371],near:[279,122],far:[326,103]}
  const frames=[start,slide,...clip.frames.slice(1)]
  // The original front leg kicks after the rear foot slides in.
  const kicking=clip.kickingLeg==='front' ? frames : frames.map((frame,i)=>{
    if (i<2) return frame
    const p={...guard,...frame}
    const shift=([x,y])=>[x-126,y]
    return {...p,hip:shift(p.hip),shoulder:shift(p.shoulder),near:shift(p.near),far:shift(p.far),
      front:shift(p.back),back:shift(p.front),frontAngle:p.backAngle,backAngle:p.frontAngle}
  })
  kicking[kicking.length-1]={...guard,hip:[286,247],shoulder:[286,137],
    back:[230,371],front:[365,371],near:[326,137],far:[375,121]}
  return {...clip,frames:kicking,kickingLeg:'front',peak:3,
    focus:['back','back','frontKnee','front','frontKnee','front'],
    cues:[guardCue,cue('Slide the rear foot close to the front foot.',
      'Låt bakre foten glida intill den främre.','后脚向前滑近前脚。'),...clip.cues.slice(1,-1),reset]}
}
syllabusClips['Surikomi Maegeri Ch']=slideIn(leadKick)
syllabusClips['Surikomi Mawashigeri Ch']=slideIn(roundKick)
syllabusClips['Surikomi Mawashigeri J']=slideIn(syllabusClips['Mawashigeri J'])
syllabusClips['Surikomi Sokuto Ch']=slideIn(syllabusClips['Sokuto Ch'])
syllabusClips['Surikomi Sokuto J']=slideIn(levelVariant(sideKick,[447,110],
  cue('Extend the outer edge of the foot at the upper level.','För ut fotens ytterkant på övre nivå.','以脚外缘向上段踢出。')))

// Syllabus-only techniques. The top view shows the lateral displacement
// that is hidden by the side projection.
syllabusClips['Nagashizuki J']={
  frames:[{}, {...step,front:[401,362],near:[339,124],far:[403,117]},
    {hip:[330,254],shoulder:[358,149],front:[429,371],back:[228,371],near:[391,128],far:[494,99]},
    {hip:[340,250],shoulder:[351,141],front:[429,371],back:[255,371],near:[385,143],far:[442,122]}],
  focus:['front','front','far','far'],evade:true,
  cues:[guardCue,
    cue('Move forward off the centre line. Follow the red dot in the top view.',
      'Gå framåt vid sidan av mittlinjen. Följ den röda punkten i bilden uppifrån.','向前移出中线。俯视图中的红点表示移动方向。'),
    cue('Let the upper punch flow with the body shift.',
      'Låt det höga slaget följa kroppens förflyttning.','身体闪移的同时向上段出拳。'),reset]
}
syllabusClips['Zenshinshite J Renzuki Ch']={
  frames:[lunge.frames[0],lunge.frames[1],{...lunge.frames[2],near:[464,100]},
    {...lunge.frames[2],shoulder:[335,139],near:[360,192],far:[482,150]},lunge.frames[3]],
  focus:['front','back','near','far','near'],
  cues:[guardCue,lunge.cues[1],
    cue('Advance with the first fist at the upper level.',
      'Gå framåt med första slaget på övre nivå.','前进时第一拳打上段。'),
    cue('Follow with the other fist at the middle level.',
      'Följ upp med den andra näven på mellannivå.','另一拳随即打中段。'),reset]
}
