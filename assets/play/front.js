// Front-facing poses use screen left and right, not the student's left and right.
// Wrist and elbow coordinates are offsets from the centre of the belt line.
function cue(en,sv,zh) {
  translations[en]=[sv,zh]
  return en
}
const baseFront = {
  waist:221, shift:0, spread:52, toes:0, lift:0,
  left:[-33,-113], right:[33,-113], leftElbow:[-64,-55], rightElbow:[64,-55]
}
const atSides = {left:[-57,26],right:[57,26],leftElbow:[-53,-37],rightElbow:[53,-37]}
const closed = {...atSides,spread:15,waist:216}
const open = {...atSides,spread:56,waist:222}
const together = cue('Bring both heels together.','För ihop hälarna.','双脚跟并拢。')
const separate = cue('Step out to shoulder width.','Kliv ut till axelbredd.','双脚分开至肩宽。')
const upright = cue('Stand upright with the arms at your sides.','Stå rak med armarna längs sidorna.','身体直立，双臂自然下垂。')
const feet = (first,second,third,mid,end,focus='feet')=>({
  view:'front', frames:[first,second,third,first], focus,
  cues:[upright,mid,end,relax]
})
const block = (prepare,finish,mid,end,focus='left')=>({
  view:'front',frames:[{},prepare,finish,{}],focus,
  cues:['Start in guard.',mid,end,reset]
})
const crossed = {left:[30,-103],right:[-30,-100],leftElbow:[-32,-54],rightElbow:[32,-54]}
const wide = {left:[-86,-111],right:[86,-111],leftElbow:[-65,-51],rightElbow:[65,-51]}
const chambered = {right:[45,-12],rightElbow:[73,-56]}

Object.assign(poses,{
  'Soto-uke':block(
    {left:[29,-54],leftElbow:[-30,-35]}, {...wide,...chambered},
    cue('Bring the blocking fist across the waist.','För den blockerande näven över midjan.','将格挡拳移至腰部另一侧。'),
    cue('Sweep the forearm outward from the centre.','För underarmen utåt från mitten.','前臂从中线向外格挡。')),
  'Uchi-uke':block(
    {left:[-107,-144],leftElbow:[-102,-84]}, {...chambered,left:[-5,-119],leftElbow:[-43,-64]},
    cue('Raise the fist outside the shoulder.','Lyft näven utanför axeln.','将拳抬至肩膀外侧。'),
    cue('Bring the forearm inward toward the centre.','För underarmen inåt mot mitten.','前臂向内移至中线附近。')),
  'Jūji-uke':block(
    {left:[-62,-14],right:[62,-14]},
    {left:[30,-186],right:[-30,-186],leftElbow:[-30,-143],rightElbow:[30,-143]},
    cue('Draw both fists to the hips.','Dra båda nävarna till höfterna.','双拳收至髋部。'),
    cue('Cross the forearms to form an X above the face.','Korsa underarmarna i ett X ovanför ansiktet.','双前臂在面部上方交叉成 X 形。'),'both'),
  'Kakiwake-uke':block(crossed,wide,
    cue('Cross the arms in front of the chest.','Korsa armarna framför bröstet.','双臂在胸前交叉。'),
    cue('Spread both forearms apart with elbows down.','För isär underarmarna med armbågarna nedåt.','双前臂分开，肘部下沉。'),'both'),
  'Heisoku-dachi':feet(open,{...closed,toes:30},closed,together,
    cue('Bring the toes together as well.','För även ihop tårna.','脚尖也并拢。')),
  'Musubi-dachi':feet(open,closed,{...closed,toes:35},together,
    cue('Turn the toes out, keeping the heels together.','Vrid ut tårna med hälarna ihop.','脚跟并拢，脚尖向外打开。')),
  'Heikō-dachi':feet(closed,{...open,toes:22},open,separate,
    cue('Point both feet straight ahead, parallel.','Rikta fötterna parallellt rakt fram.','双脚平行，脚尖朝前。')),
  'Hachiji-dachi':feet(closed,open,{...open,toes:21},separate,
    cue('Keep the heels apart and turn the toes slightly out.','Behåll avståndet mellan hälarna och vrid ut tårna lite.','保持两脚跟间距，脚尖微向外。')),
  'Kiba-dachi':feet(open,{...atSides,spread:105,waist:243},
    {spread:117,waist:264,left:[-47,-15],...chambered},
    cue('Widen the stance with the feet parallel.','Bredda ställningen med parallella fötter.','双脚平行，向两侧分开。'),
    cue('Lower the hips evenly. Keep the torso upright.','Sänk höfterna jämnt. Håll överkroppen upprätt.','髋部平稳下沉，上身直立。'),'knees'),
  'Tsuru-ashi-dachi':feet(open,{shift:-43},{shift:-52,lift:104},
    cue('Shift the weight onto one foot.','Flytta vikten till ena foten.','将重心移到一只脚上。'),
    cue('Raise the free knee and fold the foot beside the supporting leg.','Lyft det fria knät och vik in foten intill stödbenet.','提起另一侧膝盖，脚收至支撑腿旁。'),'rightFoot'),
  'Yōi':feet(closed,{...open,toes:18},
    {...open,toes:18,left:[-43,3],right:[43,3],leftElbow:[-60,-50],rightElbow:[60,-50]},separate,
    cue('Bring the fists just in front of the thighs, shoulders relaxed.','Håll nävarna framför låren och slappna av i axlarna.','双拳置于大腿前方，双肩放松。'),'both')
})

function frontTorso() {
  shape('M-51 -97L-16 -115H16L51 -97L38 -29L54 21L0 28L-54 21L-38 -29Z',white)
  shape('M-40 -71L-18 -38L-34 -43L-11 -26L-25 23L-52 20L-37 -29Z M37 -50L20 -18L45 13L35 -25Z',shade,null)
  shape('M-14 -124H14L18 -104L0 -71L-18 -104Z',skin)
  shape('M-17 -116L-28 -108L14 -40L25 -45Z M17 -116L27 -107L-15 -28L-31 -28Z',white)
  shape('M21 -109L-21 -31 M-20 -109L1 -76 M-29 12L-16 -12 M34 10L20 -10',null,ink,1.4)
  shape('M-43 -28Q0 -20 43 -28V-13Q0 -7 -43 -13Z M-5 -19L-34 27L-20 31L1 -7L23 38L34 31L6 -19Z',ink)
  shape('M-11 -26L12 -25L8 -10H-7Z','#405361')
  shape('M22 30L31 24 M20 26L29 20',null,'#f5c364',2)
  place([0,-149],0,()=>{
    shape('M-25 -14L-22 12L-9 24H9L22 12L25 -14Z',skin)
    shape('M-20 -6L-14 11L-2 23H-9L-21 11Z',rust,null)
    shape('M-24 0L-32 -19L-25 -18L-29 -31L-17 -27L-4 -39L-2 -31Q18 -42 33 -24L26 -23L32 -16L22 2L19 -15L-20 -15Z',ink)
    shape('M-27 -20Q0 -23 27 -20L25 -11Q0 -14 -25 -11Z M-24 -19L-54 -26L-67 -19L-26 -13Z M-24 -15L-50 2L-64 0L-34 -16Z',red,ink,1.8)
    shape('M-17 -6L-5 -3 M17 -6L5 -3 M-5 14H5 M0 4L-2 8H1',null,ink,2)
    for (const x of [-11,11]) dot([x,1],2,ink)
  })
}

// Heel positions and toe directions are easier to compare from overhead.
function footprints(p) {
  place([524,93],0,()=>{
    dot([0,0],77,white)
    dot([0,0],74,accent)
    dot([0,0],71,'#fbf2da')
    shape('M0 -40V-62 M-6 -55L0 -62L6 -55',null,accent,3)
    for(const sign of [-1,1]) {
      place([sign*(7+p.spread*.34),28],sign*p.toes*Math.PI/180,()=>{
        shape('M-9 0Q-12 -22 -14 -34Q-15 -52 0 -54Q15 -52 13 -34L9 0Q0 15 -9 0Z',ink,null)
        shape('M0 -20V-44 M-5 -38L0 -44L5 -38',null,white,2)
      })
    }
  })
}
function frontPose(move,time) {
  const pos=Math.floor(time)
  const a={...baseFront,...move.frames[pos]}, b={...baseFront,...move.frames[pos+1]}
  const p={}, t=time-pos
  for(const key of Object.keys(a)) {
    p[key]=Array.isArray(a[key])?mix(a[key],b[key],t):a[key]+(b[key]-a[key])*t
  }
  const point=([x,y])=>[320+p.shift+x,p.waist+y]
  for(const key of ['left','right','leftElbow','rightElbow']) p[key]=point(p[key])
  p.leftFoot=[320-p.spread,371]
  p.rightFoot=[320+p.spread-p.lift*.68,371-p.lift]
  p.leftKnee=[320-p.spread*.86+p.shift*.12,(371+p.waist)/2]
  p.rightKnee=[320+p.spread*.86,(371+p.waist)/2-p.lift*.79]
  return p
}
function drawFront(move,time) {
  const p=frontPose(move,time)
  const previous=frontPose(move,Math.max(0,Math.ceil(time)-1))
  const center=320+p.shift
  place([320,385],0,()=>{ctx.scale(1,.055);dot([0,0],150,'#6a482f48')})
  for(const side of ['left','right']) {
    const sign=side==='left'?-1:1
    place(p[side+'Foot'],0,()=>{
      ctx.scale(sign,1)
      const reach=14+p.toes*.57
      shape(`M-11 -18L-13 9Q-14 16 -8 16H${reach}Q${reach+6} 12 ${reach-1} 6L10 -5V-18Z`,skin)
      shape(`M${reach-6} 10v5 M${reach-11} 10v5`,null,ink,1.4)
    })
    cloth([center+sign*21,p.waist],p[side+'Knee'],p[side+'Foot'],true,false)
  }
  place([center,p.waist],0,frontTorso)
  for(const side of ['right','left']) {
    const elbow=p[side+'Elbow'],wrist=p[side]
    const shoulder=[center+(side==='left'?-43:43),p.waist-92]
    hand(wrist,angle(elbow,wrist),move.focus==='feet'?'relaxed':'fist')
    cloth(shoulder,elbow,wrist,false,side==='right')
  }
  const pairs={feet:['leftFoot','rightFoot'],knees:['leftKnee','rightKnee'],both:['left','right']}
  for (const key of pairs[move.focus]||[move.focus]) highlight(previous[key],p[key])
  if (move.focus==='feet'||move.focus==='knees') footprints(p)
}
