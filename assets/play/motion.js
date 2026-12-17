// Side-view keyframes in canvas coordinates. Each limb has a joint and an endpoint.
const poses = {
  'Jōdan-zuki': {arm:[261,129,323,109]},
  'Chūdan-zuki': {arm:[264,149,328,149]},
  'Gedan-zuki': {arm:[258,174,314,202]},
  'Age-uke': {arm:[253,109,203,68]},
  'Gedan-barai': {arm:[238,196,280,245]},
  'Hiza-geri': {leg:[283,174,251,245]},
  'Mae-geri': {leg:[290,194,365,169]}
}

const dojo = (() => {
  const ctx = document.querySelector('canvas').getContext('2d')
  ctx.scale(2,2)
  const ink = '#192f3d', skin = '#cf8655'
  let frame
  function line(color,width,...points) {
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.lineCap=ctx.lineJoin='round'
    ctx.beginPath()
    for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1])
    ctx.stroke()
  }
  function oval(color,x,y,w,h=w) {
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.ellipse(x,y,w,h,0,0,Math.PI*2)
    ctx.fill()
  }
  function limb(color,width,x,y,[a,b,c,d],foot=false) {
    const end = foot ? [c+17,d+2] : [c,d]
    line(ink,19,a,b,c,d,...end)
    line(skin,14,a,b,c,d,...end)
    const path=[x,y,a,b,c*.72+a*.28,d*.72+b*.28]
    line(ink,width+4,...path)
    line(color,width,...path)
    if(!foot) oval(skin,c,d,10,9)
  }
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  function draw(pose,t) {
    ctx.fillStyle='#f1e7d4'
    ctx.fillRect(0,0,420,380)
    oval('#dc4937',219,157,117)
    for(const [color,y] of [['#dfd1bc',245],['#cdbfa9',282]]) {
      for(let x=0;x<420;x++){
        const ridge=y+18*Math.sin(x/47+y)+8*Math.cos(x/21)
        ctx.fillStyle=color
        ctx.fillRect(x,ridge,1,320-ridge)
      }
    }
    oval('#bcad95',207,314,113,7)
    const kick=!!pose.leg
    const x=185+(kick?29:9)*t
    const s=x+12-(kick?25:0)*t
    const guard=[246,187,269,130]
    const chamber=[282,185,253,254]
    const leg=mix([151,258,118,306],chamber,Math.min(1,t*1.6))
    limb('#c6d0d6',34,x,215,mix([243,251,269,306],[222,257,219,306],kick?t:0),true)
    limb('#c6d0d6',25,s,146,mix(guard,[s+45,188,s+75,130],t))
    limb('#fffdf7',35,x,215,kick?mix(leg,pose.leg,Math.max(0,t*2.7-1.7)) : [151,258,118,306],true)
    line(ink,58,s,149,x,209)
    line('#fffdf7',53,s,149,x,209)
    line('#81919e',4,s-12,128,s+14,165,x-6,205)
    line(ink,13,x-25,206,x+26,208)
    line(ink,8,x+18,208,x+34,243)
    line(ink,8,x+18,208,x+12,241)
    line(skin,23,s,134,s+3,111)
    oval(ink,s+3,98,25,29)
    oval(skin,s+10,104,19,24)
    oval(skin,s+27,106,5,4)
    oval(ink,s,86,24,12)
    oval(ink,s+19,102,2)
    limb('#fffdf7',26,s-6,148,mix([162,194,221,162],pose.arm||[s-28,187,s+25,163],t))
  }
  return function play(name,slow=false,manual=false) {
    cancelAnimationFrame(frame)
    if(!name) return
    const start=performance.now()
    const still=!manual && matchMedia('(prefers-reduced-motion: reduce)').matches
    function animate(now) {
      const elapsed=(now-start)/(slow?2:1)
      const phase=still?1:Math.max(0,Math.min(1,(elapsed-150)/560))
      draw(poses[name],(1-Math.cos(phase*Math.PI))/2)
      if(!still && elapsed<710) frame=requestAnimationFrame(animate)
    }
    animate(start)
  }
})()
