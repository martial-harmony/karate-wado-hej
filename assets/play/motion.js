// Side view, facing right. A frame overrides only the points that move from guard.
// hip, shoulder, ankles, and wrists use [x,y]. Foot angles are in degrees.
const guard = {
  hip:[290,255], shoulder:[296,145],
  back:[204,371], front:[363,371], near:[334,148], far:[386,125],
  backAngle:0, frontAngle:0
}

const lifted = {
  hip:[342,224], shoulder:[334,114], back:[376,263], front:[356,371],
  near:[359,128], far:[412,102], backAngle:52
}
const raised = {...lifted,back:[374,248],backAngle:58}
const kick = {...lifted,shoulder:[318,117],near:[348,126],far:[401,105],back:[491,183],backAngle:-39}
const rear = {hip:[260,247],shoulder:[293,142],front:[264,371],back:[207,293],backAngle:55}
const set = {near:[308,218],far:[404,148]}
const ready = {
  hip:[295,215], shoulder:[295,105], back:[282,371], front:[305,371],
  near:[285,241], far:[315,241]
}
const stride = {hip:[314,261],shoulder:[319,151],front:[403,371],near:[352,150],far:[410,132]}
const step = {hip:[290,243],shoulder:[296,133],near:[334,136],far:[386,113]}
const relax = 'Return to the starting position.'
const reset = 'Bring both hands back to guard.'
const brace = 'Keep the supporting knee soft.'
const pull = 'Draw the near fist back beside the waist.'
const punch = (end, cue, hand='fist') => ({
  frames:[{},set,{near:end,far:[301,217],shoulder:[310,146]},{}],
  cues:['Settle into guard.',pull,cue,reset],hand,detail:"hand"
})
function travel(dx) {
  const offset = Object.fromEntries(Object.entries(guard).filter(([,v])=>Array.isArray(v))
    .map(([key,[x,y]])=>[key,[x+dx,y]]))
  const foot = dx>0?'front':'back'
  const other = dx>0?'back':'front'
  return {
    frames:[{},{[foot]:[guard[foot][0]+dx/2,360]},
      {...offset,[other]:[guard[other][0]+dx/2,365]},offset],
    cues:['Start with the feet apart.', 'Slide the '+foot+' foot first.',
      'Let the '+other+' foot follow.', 'Restore the original distance between the feet.'],
    focus:[foot,foot,other,other]
  }
}

const poses = {
  'Mae-geri': {
    frames:[{},lifted,kick,lifted,{}],detail:"foot",
    cues:['Keep the hands up.', 'Lift the rear knee with the heel folded underneath.',
      'Extend the lower leg forward. Draw the toes back.', 'Fold the leg before setting the foot down.',relax],
    focus:['back','backKnee','back','backKnee','back']
  },
  'Hiza-geri': {
    frames:[{},lifted,{...raised,back:[371,244]},lifted,{}],
    cues:[brace,'Fold the rear leg.', 'Lift the knee higher, keeping the heel tucked in.',
      'Lower the knee under control.',relax],
    focus:'backKnee'
  },
  'Ushiro-geri': {
    frames:[{},rear,{...rear,shoulder:[321,154],near:[349,160],far:[411,144],
      back:[106,225],backAngle:85},rear,{}],detail:"foot",
    cues:['Check behind you. This view starts after the turn.', 'Draw the knee under the hip.',
      'Drive the heel straight back with the toes down.', 'Fold the leg under the hip.',relax],
    focus:'back'
  },
  'Jōdan-zuki':punch([436,105],'Extend the fist toward the upper level.'),
  'Chūdan-zuki':punch([443,151],'Send the fist forward at chest level.'),
  'Gedan-zuki':punch([428,207],'Angle the punch down toward the lower level.'),
  'Nukite':punch([437,157],'Extend the fingers together in line with the forearm.','spear'),
  'Teishō-uchi':punch([440,150],'Raise the fingers so the heel of the palm leads.','palm'),
  'Morote-zuki':{
    frames:[{},{near:[286,218],far:[318,213]},{near:[421,178],far:[443,128]},{}],
    cues:['Start in guard.','Draw both hands back.', 'Extend both fists together at two heights.',reset],
    focus:'both'
  },
  'Age-uke':{
    frames:[{},{near:[360,182],far:[378,151]},{near:[303,47],far:[306,217]},{}],
    cues:['Begin with both hands up.', 'Bring the near arm across the body.',
      'Raise the forearm above the brow, wrist higher than elbow.', reset]
  },
  'Gedan-barai':{
    frames:[{},{near:[313,119],far:[409,192]},{near:[370,247],far:[310,217]},{}],
    cues:['Start with a steady base.', 'Bring the near fist toward the opposite shoulder.',
      'Sweep the forearm down and out above the front thigh.',reset]
  },
  'Zenkutsu-dachi':{
    frames:[ready,{...step,front:[358,363]},stride,ready],
    cues:['Stand tall.', 'Step forward with the front foot.',
      'Bend the front knee and lengthen the rear leg.',relax],
    focus:['front','front','frontKnee','front']
  },
  'Neko-ashi-dachi':{
    frames:[{}, {...step,hip:[260,252],shoulder:[266,142]},
      {hip:[236,263],shoulder:[239,153],front:[318,353],frontAngle:42,near:[281,154],far:[338,136]},{}],
    cues:['Start in guard.', 'Shift the hips back.', 'Keep the weight on the rear leg. Touch down lightly with the ball of the front foot.',relax],
    focus:['hip','hip','front','hip']
  },
  'Mae e':travel(65),
  'Ushiro e':travel(-65),
  'Rei':{
    frames:[ready,{...ready,shoulder:[320,108],near:[304,244],far:[332,244]},
      {...ready,shoulder:[356,124],near:[316,257],far:[344,257]},ready],
    cues:['Stand tall with the hands by your sides.','Hinge forward from the hips.',
      'Keep the head in line with the back as you bow.', 'Rise smoothly to standing.'],
    focus:'shoulder',hand:'relaxed'
  }
}
