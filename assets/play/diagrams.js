'use strict'

// All diagrams use the same coordinate system. The callouts are HTML buttons
// positioned over the drawing, so touch, mouse and keyboard work alike.
const ink = '#203b48', red = '#b33724'
const path = (d,fill='none',stroke=ink,width=2) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
// The square portraits occupy x=40…440 in the 480 × 400 viewBox.
// Each landmark gives the female and male anchor, then label side and y.
const landmarks = {
  Atama:[[240,19],[240,18],0,34], Kao:[[240,44],[240,43],1,38],
  Kubi:[[240,65],[240,64],0,89], Kata:[[273,85],[278,81],1,94],
  Mune:[[226,106],[224,107],0,144], Hiji:[[294,133],[301,134],1,150],
  Hara:[[238,140],[238,143],0,199], Tekubi:[[301,182],[305,184],1,206],
  Te:[[177,200],[171,202],0,254], Koshi:[[263,175],[265,178],1,262],
  Hiza:[[206,272],[206,272],0,309], Ashi:[[280,381],[280,381],1,357],
  Kakato:[[202,384],[202,384],0,364]
}
const levels = {Jōdan:[2,74],Chūdan:[74,154],Gedan:[154,397]}
function levelBand(name,male) {
  const [a,b]=levels[name]
  const y=male && a===154?158:a
  const bottom=male && b===154?158:b
  return `<rect x="144" width="192" y="${y}" height="${bottom-y}" fill="${red}" opacity=".21"/>`+
    path(`M144 ${y}H336M144 ${bottom}H336`,'none',red,2)
}

// Trace the jacket and trousers together. The belt is a separate shape
// so the two equipment cards can use the same unmarked front portrait.
function equipment(name,male) {
  const belt=male?
    'M210 157L270 157V168H248L257 235L246 237L240 175L232 237L220 236L231 168H210Z':
    'M213 153L267 153V164H248L265 232L255 234L240 166L229 235L219 233L233 164H213Z'
  const jacket=male?
    'M219 70L194 80L161 156L190 168L202 130L211 161L194 202L202 204L181 350L222 356L240 233L258 356L299 350L278 204L286 202L269 161L278 130L290 168L319 156L286 80L261 70L240 102Z':
    'M220 72L201 81L170 151L197 163L207 127L214 159L197 196L205 198L185 349L220 355L240 228L260 355L295 349L275 198L283 196L266 159L273 127L283 163L310 151L279 81L260 72L240 95Z'
  if(name==='Obi') return `<g fill-opacity=".52">${path(belt,'#fa4b2a',red,1)}</g>`
  return `<path d="${jacket} ${belt}" fill-rule="evenodd" fill="${red}" opacity=".26"/>`
}

function foot(x,y,angle,left,fill=ink) {
  const toes = [[-11,-38,6],[1,-39,4.7],[10,-36,4],[17,-30,3.4],[21,-23,3]]
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${left?-1:1} 1)">`+
    path('M-16 -23C-16 -35 7 -36 18 -20C26 -6 15 14 15 33C15 53 -12 54 -11 35C-10 15 -2 14 -14 -10Z',fill,fill)+
    toes.map(([x,y,r])=>dot(x,y,r,fill)).join('')+'</g>'
}
const stances = {
  'Heikō-dachi':[[180,210,0],[300,210,0]],
  'Hachiji-dachi':[[180,210,-15],[300,210,15]],
  'Musubi-dachi':[[211,210,-27],[269,210,27]],
  'Heisoku-dachi':[[222,210,0],[258,210,0]],
  'Zenkutsu-dachi':[[186,123,0],[294,289,28]]
}
function footprints(name) {
  const arrow=path('M240 65V26M227 39L240 26L253 39','none',red,4)
  const guide=path('M94 210H386M240 75V370','none','#c9cfcb',1.5)
  if(stances[name]) {
    const [l,r]=stances[name]
    return guide+arrow+foot(...l,true)+foot(...r,false)
  }
  const forward=name==='Mae e', start=forward?297:110, end=forward?110:297
  const pair=(y,color)=>foot(185,y,0,true,color)+foot(295,y,0,false,color)
  return guide+pair(start,'#a5b1b1')+pair(end,ink)+
    `<g transform="rotate(${forward?0:180} 240 205)">`+path('M240 271V139M222 157L240 139L258 157','none',red,6)+'</g>'
}
function compass(name) {
  const angles={Mae:[0],Ushiro:[180],Hidari:[-90],Migi:[90],Yoko:[-90,90]}
  return foot(211,200,0,true)+foot(269,200,0,false)+[0,90,180,-90].map(a=>
    `<g transform="rotate(${a} 240 200)">`+path('M240 119V49M216 73L240 49L264 73','none',
      angles[name].includes(a)?red:'#c9cfcb',angles[name].includes(a)?10:4)+'</g>').join('')
}
function hand(name) {
  const open=name==='Kaishō'||name==='Shuto-uchi'
  const base=open?
    path('M187 346L181 269L140 193Q136 173 151 174L179 199L172 83Q174 59 195 71L205 156L204 56Q214 34 230 52L236 153L241 67Q251 48 267 67V161L281 105Q299 86 307 109L300 208L285 277L284 346Z','#fff')+
    path('M179 199Q214 222 216 264M204 180Q243 165 273 181M204 291Q241 301 270 291'):
    path('M177 344L172 262L144 207L137 123Q146 97 175 108L183 165L180 92Q191 70 218 86L224 155L222 85Q239 66 263 84L266 153L268 98Q291 79 307 101L312 176L327 197L299 269L296 344Z','#fff')+
    path('M139 151Q157 179 183 165Q205 180 224 155Q239 171 266 153Q293 170 312 150M312 176L219 173Q199 206 268 215L245 250M190 277Q229 285 286 277')
  const highlight={'Shuto-uchi':'M304 191L301 212L287 267',Seiken:'M226 85Q239 74 260 85M271 99Q289 84 304 102',Tekubi:'M185 297H292'}
  return base+(highlight[name]?path(highlight[name],'none',red,10):'')
}
