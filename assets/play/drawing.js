'use strict'
// Work in the illustration's 640 × 440 coordinate space.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
ctx.scale(2,2)
ctx.lineJoin = ctx.lineCap = 'round'
const ink='#152936', white='#fffdf6', shade='#c4d2d6', skin='#eda673', rust='#be5737'
const red='#ca392b', accent='#006f74'
function shape(coords, fill, stroke=ink, width=2.6) {
  const path = new Path2D(coords)
  if (fill) {
    ctx.fillStyle=fill
    ctx.fill(path)
  }
  if (stroke) {
    ctx.lineWidth=width
    ctx.strokeStyle=stroke
    ctx.stroke(path)
  }
}
function dot([x,y],r,color) {
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fill()
}
function place([x,y],angle,draw) {
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  draw()
  ctx.restore()
}

function landscape() {
  const sky=ctx.createLinearGradient(0,0,0,425)
  sky.addColorStop(0,'#f1e5cc')
  sky.addColorStop(1,'#fffae9')
  ctx.fillStyle=sky
  ctx.fillRect(0,0,640,440)
  dot([276,177],134,'#e76549')
  shape('M0 95H104L127 87H173L148 95H221L196 100H0 M391 116H519L546 108H640V121H412 M47 144H172L149 148H25', '#fff4dcaa', null)
  shape('M0 208L52 197L115 223L218 209L285 224L374 189L416 182L476 153L505 152L558 198L595 182L640 205V371H0Z','#d4c4a8',null)
  shape('M331 251L470 163L488 158L476 179L450 190L428 214L419 214L411 222Z M475 153L505 152L535 178L509 167L514 177L492 164L462 181L468 170L423 186Z','#f9edd4',null)
  shape('M0 157L88 208L124 221L145 236L242 260L363 249L441 283L524 242L580 229L640 194V375H0Z','#aeb6a9',null)
  shape('M0 214L72 239L129 272L232 298L358 302L481 284L601 252L640 235V388H0Z','#758e8a',null)
  shape('M0 292H232L147 306H0 M439 294H640V299H392 M116 321H529L411 333Z','#fff4dc77',null)
  for(const [x,h] of [[15,133],[39,89],[67,61],[89,76],[105,51],[545,63],[562,51],[586,99],[624,141]]) {
    place([x,358],0,()=>{
      ctx.scale(h/100,h/100)
      shape('M-3 0L0 -100L12 -77L6 -78L19 -64L9 -65L23 -48L14 -51L29 -30L15 -33L34 -15L3 -18L3 0Z M1 -100L-10 -81L-5 -81L-17 -69L-10 -69L-25 -50L-14 -53L-30 -32L-17 -35L-32 -19L1 -23Z','#3c5a5a',null)
    })
  }
  shape('M0 350H640V440H0Z','#efd9b6',null)
  shape('M0 350H640 M0 363H640 M0 394H640 M0 433H640 M206 350L44 440 M434 350L596 440 M296 350L264 440 M344 350L376 440',null,'#d7b78d',1.5)
  shape('M0 337H640V344H0Z M0 350H640V354H0Z M0 60H14V350H0Z M626 60H640V350H626Z M80 340H88V350H80Z M552 340H560V350H552Z',ink,null)
  shape('M0 0H14V350H0Z M626 0H640V350H626Z M0 0H640V8H0Z',ink,null)
}
landscape()
const background = document.createElement('canvas')
background.width=canvas.width
background.height=canvas.height
background.getContext('2d').drawImage(canvas,0,0)

const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
const lengthOf=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// Two equal segments meet at the joint. Knees bend forward, elbows backward.
function joint(a,b,r,sign) {
  const [x,y]=mix(a,b,.5)
  const d=angle(a,b)+sign*Math.PI/2
  const offset=Math.sqrt(Math.max(0,r*r-lengthOf(a,b)**2/4))
  return [x+offset*Math.cos(d),y+offset*Math.sin(d)]
}
function foot(point,rotation) {
  place(point,rotation*Math.PI/180,()=>{
    shape('M-10 -16L-12 8Q-12 16 -3 15L29 15Q37 14 33 8L14 0L10 -16Z',skin)
    shape('M-10 5L-9 12L9 12L-3 8L-5 -6H-10Z',rust,null)
    shape('M24 9L30 10 M20 11L23 14',null,ink,1.3)
  })
}
function hand(p,d,type) {
  place(p,d,()=>{
    if(type==='palm') {
      shape('M-20 -9L-4 -9L2 -30Q7 -36 10 -30L13 -12L16 2Q16 12 4 11L-20 9Z',skin)
      shape('M-1 -5L-4 -17Q-1 -22 3 -15L8 -6 M6 -29L8 -18',null,ink,1.7)
    } else if(type==='spear'||type==='relaxed') {
      shape('M-22 -8L14 -10L31 -6Q37 -3 33 0L23 5L6 10L-22 8Z',skin)
      shape('M3 5L14 1L30 -1 M13 -5L31 -4',null,ink,1.4)
    } else {
      shape('M-26 -9L-6 -9L0 -14L13 -13Q19 -12 18 -6L16 7Q15 13 8 12L0 10L-26 8Z',skin)
      shape('M-18 2L8 5L15 0V7L10 11L-20 6Z',rust,null)
      shape('M-3 1L3 -2L11 1L9 6L1 6 M9 -12L8 -7 M2 -12L1 -7',null,ink,1.6)
    }
  })
}
function cloth(start,jointPoint,end,leg,far) {
  const size=leg?24:18
  const fill=far?'#dce4e4':white
  const fold=far?'#9caeb7':shade
  const d=angle(start,jointPoint)
  // Overlap the two pieces at the bend, leaving a continuous outer contour.
  dot(jointPoint,size+1.4,ink)
  place(start,d,()=>{
    const l=lengthOf(start,jointPoint)
    shape(`M0 ${-size-3}L${l} ${-size}V${size}L0 ${size+3}Z`,fill)
    dot([0,0],size+2.6,ink)
    dot([0,0],size+.3,fill)
    shape(`M0 ${size-7}L${l*.6} 5L${l} ${size-1}L0 ${size+1}Z`,fold,null)
  })
  dot(jointPoint,size,fill)
  place(jointPoint,angle(jointPoint,end),()=>{
    const l=lengthOf(jointPoint,end)-(leg?12:19)
    shape(`M0 ${-size}L${l} ${-size+3}L${l+3} ${size-2}L0 ${size}`,fill)
    shape(`M-12 ${size-6}L${l-13} 2L${l-7} -6L${l+1} ${size-3}L0 ${size-1}Z`,fold,null)
    shape(`M${l-5} ${4-size}l3 ${2*size-7} M-8 ${size-4}L10 2L-2 7`,null,ink,1.5)
  })
}
function torso(p) {
  const d=angle(p.hip,p.shoulder)+Math.PI/2
  place(p.hip,d,()=>{
    const l=lengthOf(p.hip,p.shoulder)
    ctx.scale(1,l/110)
    shape('M-17 -121Q-41 -113 -34 -80L-30 -29L-47 20L0 24L33 13L28 -33L40 -94Q39 -119 15 -121Z',white)
    shape('M-32 -106L-21 -83L-26 -71L-8 -56L-30 -61L-14 -32L8 -20L-18 18L-44 18L-28 -29Z',shade,null)
    shape('M-13 -122L-8 -143L13 -143L19 -120L14 -87Z',skin)
    shape('M-11 -137L12 -135L15 -120L1 -110Z',rust,null)
    shape('M20 -123L31 -111L4 -39L-6 -47Z M-15 -126L-23 -116L20 -59L31 -26L30 -66Z',white)
    shape('M-18 -120L25 -62L29 -36 M-31 -49L-10 -41 M-22 -23L-36 11 M6 -18L-2 14',null,ink,1.5)
    shape('M-34 -33Q0 -25 30 -32L33 -18Q-1 -12 -36 -19Z M18 -21L-9 29L3 36L25 -18L44 23L54 14L30 -22Z',ink)
    shape('M14 -30L29 -32L32 -21L21 -15Z','#30404b')
    shape('M-6 24L4 30 M-3 19L7 25',null,'#e5ad56',2.2)
    // Face, hair and tied headband
    place([0,-158],0,()=>{
      shape('M-19 0L-22 -20L12 -25L23 -13L23 -1L29 8L23 10L21 22Q20 28 9 25L-9 17Z',skin)
      shape('M-11 0L0 15L19 24L10 24L-10 17Z',rust,null)
      shape('M-16 13L-27 4L-24 3L-32 -14L-26 -14L-31 -28L-20 -27L-11 -37L-9 -32Q9 -44 30 -28L26 -23L31 -21L18 -13L3 -10L-6 6Z',ink)
      shape('M-26 -13Q-7 -18 23 -16L24 -9L-25 -5Z M-24 -9Q-41 -22 -74 -7Q-58 -5 -45 -9L-27 -3Z M-26 -10Q-44 7 -59 5L-50 13Q-40 12 -23 -3Z',red,ink,1.8)
      shape('M-5 0Q-16 -8 -15 3Q-14 12 -6 11 M9 -3L21 -1 M15 15L22 15',null,ink,2)
      dot([17,2],1.9,ink)
    })
  })
}

function poseAt(move,time) {
  const pos=Math.floor(time)
  const from={...guard,...move.frames[pos]}
  const to={...guard,...move.frames[pos+1]}
  const p={}
  for (const key of Object.keys(guard)) {
    const t=time-pos
    p[key]=Array.isArray(from[key])?mix(from[key],to[key],t):from[key]+(to[key]-from[key])*t
  }
  // Interpolate the two segment angles during extension. Linear ankle motion
  // would pull the knee back into the body halfway through the kick.
  const peak=move.peak||2
  const side=move.kickingLeg||'back'
  if (move.detail==='foot' && Math.abs(time-peak)<=1) {
    const t=1-Math.abs(peak-time)
    const folded=move.frames[peak-1], extended=move.frames[peak]
    const knee=joint(folded.hip,folded[side],78,-1)
    const target=joint(extended.hip,extended[side],78,-1)
    p[side+'Knee']=mix(knee,target,t)
    const start=angle(knee,folded[side])
    const end=angle(target,extended[side])
    const delta=Math.atan2(Math.sin(end-start),Math.cos(end-start))
    const rotation=start+delta*t
    p[side]=[p[side+'Knee'][0]+78*Math.cos(rotation),p[side+'Knee'][1]+78*Math.sin(rotation)]
  }
  // The roundhouse shin travels out of the side-view plane. Project its
  // changing horizontal length while the overhead inset shows the turn.
  if (move.path) {
    const support=side==='back'?'front':'back'
    const t=Math.max(0,1-Math.abs(peak-time))
    const lift=Math.min(1,Math.max(0,2-Math.abs(peak-time)))
    p[support+'Angle']=lift*(move.path==='arc'?115:165)
    if (lift>0) {
      const knee=mix([p.hip[0]+45,p.hip[1]-31],mix(p.hip,p[side],.5),t)
      p[side+'Knee']=mix(joint(p.hip,p[side],78,-1),knee,lift)
      if (move.path==='arc') {
        const folded=move.frames[peak-1][side],end=move.frames[peak][side]
        const swing=(1-Math.cos(t*Math.PI))/2
        p[side]=mix(folded,end,swing)
        p[side][1]-=22*Math.sin(t*Math.PI)
        p[side+'Angle']=170+178*t
      }
    }
  }
  p.frontKnee ??= joint(p.hip,p.front,78,-1)
  p.backKnee ??= joint(p.hip,p.back,78,-1)
  return p
}

function highlight(a,b) {
  const distance=lengthOf(a,b)
  if (distance>50) {
    place(b,angle(a,b),()=>{
      ctx.setLineDash([3,8])
      shape(`M${-distance} 0H-30`,null,'#fffae8',6)
      shape(`M${-distance} 0H-30`,null,accent,3)
      ctx.setLineDash([])
      shape('M-25 0L-37 -8L-37 8Z',accent,white,1.5)
    })
  }
  ctx.beginPath()
  ctx.arc(...b,22,0,Math.PI*2)
  ctx.strokeStyle=white
  ctx.lineWidth=6
  ctx.stroke()
  ctx.strokeStyle=accent
  ctx.lineWidth=3
  ctx.stroke()
}
function draw(move,time) {
  ctx.drawImage(background,0,0,640,440)
  if (move.view==="front") return drawFront(move,time)
  const p=poseAt(move,time)
  const peak=move.peak||2
  place([p.hip[0],384],0,()=>{
    ctx.scale(1,.065)
    dot([0,0],152,'#6a482f48')
  })
  function leg(side,far) {
    if (move.path && side!==(move.kickingLeg||'back')) {
      // The supporting foot pivots on the floor, never in the vertical plane.
      place(p[side],0,()=>{
        const width=Math.cos(p[side+'Angle']*Math.PI/180)
        // Retain the toe box when the support foot points toward the viewer.
        dot([0,5],11,ink)
        dot([0,5],9,skin)
        ctx.scale(width,1)
        foot([0,0],0)
      })
    } else foot(p[side],p[side+'Angle'])
    cloth(p.hip,p[side+'Knee'],p[side],true,far)
  }
  function arm(side,far) {
    const root=[p.shoulder[0]+(far?18:-12),p.shoulder[1]]
    const wrist=p[side]
    const elbow=joint(root,wrist,68,1)
    hand(wrist,angle(elbow,wrist),move.hand==='relaxed'||(!far&&time>1.5&&time<2.5)?move.hand:'fist')
    cloth(root,elbow,wrist,false,far)
  }
  arm('far',true)
  const nearLeg=move.kickingLeg||'back'
  leg(nearLeg==='front'?'back':'front',true)
  leg(nearLeg,false)
  torso(p)
  arm('near',false)
  // A magnified view distinguishes the palm, fingertips and fist on small screens.
  if (move.detail && Math.abs(time-peak)<.48) {
    const center=[534,89]
    ctx.save()
    ctx.globalAlpha=Math.min(1,(.48-Math.abs(time-peak))*5)
    dot(center,71,white)
    dot(center,68,accent)
    dot(center,65,'#fbf2da')
    ctx.clip()
    place(center,0,()=>{
      if (move.detail==='hand') {
        ctx.scale(2.4,2.4)
        hand([-10,move.hand==='palm'?9:0],0,move.hand)
      } else {
        ctx.scale(2.3,2.3)
        foot([-6,0],p[nearLeg+"Angle"])
      }
    })
    ctx.restore()
  }
  const step=Math.round(time)
  const focus=Array.isArray(move.focus)?move.focus[step]:move.focus||'near'
  const previous=poseAt(move,Math.max(0,Math.ceil(time)-1))
  const pairs={both:['near','far'],reverse:['near','front'],sameSide:['near','back'],lead:['far','front']}
  for (const key of pairs[focus]||[focus]) highlight(previous[key],p[key])
  if (move.evade) {
    place([103,98],0,()=>{
      dot([0,0],73,white)
      dot([0,0],70,accent)
      dot([0,0],67,'#fbf2da')
      shape('M-54 0H54',null,'#9b9b8b',2)
      shape('M-43 0L-3 -32L44 -32L35 -39M44 -32L35 -25',null,accent,3)
      dot([Math.min(time,2)*41-43,-32*Math.min(time,1)],8,red)
    })
  }
  if (move.path) kickDiagram(move.path,time-peak)
}

function kickDiagram(path,relative) {
  const t=Math.max(0,1-Math.abs(relative))
  const lift=Math.min(1,Math.max(0,2-Math.abs(relative)))
  const arc=path==='arc'
  place([108,97],0,()=>{
    dot([0,0],77,white)
    dot([0,0],74,accent)
    dot([0,0],71,'#fbf2da')
    const point=u=>arc?[-43+92*u,34+12*u-92*u*u]:[-10+65*u,8]
    const guide=new Path2D()
    for(let i=0;i<=40;i++) guide.lineTo(...point(i/40))
    ctx.setLineDash([3,5])
    ctx.lineWidth=3
    ctx.strokeStyle=accent
    ctx.stroke(guide)
    ctx.setLineDash([])
    place(point(1),angle(point(.9),point(1)),()=>shape('M0 0L-12 -7V7Z',accent,null))
    place([-24,-20],-lift*(arc?2:2.88),()=>{
      shape('M-16 -7H11Q24 -7 20 6Q14 12 -15 7Q-24 0 -16 -7Z',ink,null)
      shape('M-5 0H11L6 -4M11 0L6 4',null,white,2)
    })
    dot(point(t),9,white)
    dot(point(t),7,red)
  })
}
