import {center,width} from './race.mjs'

// The crest is a physical location, never a reflecting wall. Gravity
// and friction decide whether a shot reaches the far side.
export function overCrest(x,s){
 return Math.abs(x-center(s))>width(s)+.79
}

// Remove all velocity into the sand. A grazing hit can slide along it.
export function archContact(x,s,vx,vs,dt){
 const offset=x-center(13)
 if(s<=11.85||s>=14.12||Math.abs(offset)<=1.09)return null
 const oldS=s-vs*dt
 if(oldS<=11.85||oldS>=14.12)
  return {x,s:oldS<=11.85?11.849:14.121,vx:vx*.32,vs:0,impact:Math.abs(vs)}
 return {x:center(13)+Math.sign(offset)*1.089,s,vx:0,vs:vs*.42,impact:Math.abs(vx)}
}

// Resolve gravity before friction so a marble can roll back through zero.
// Filter out the tiny visual peaks. A bank may redirect a shot but it
// cannot return more downhill energy than the smooth channel provides.
export function bankHeight(x,s){
 const u=Math.abs(x-center(s)),w=width(s)
 const t=Math.max(0,Math.min(1,(u-w+.48)/1.22))
 return .12*Math.min(1,u/w)**2+(x>center(s)?1.15:.64)*t*t*(3-2*t)
}
export function roll(x,s,vx,vs,height,dt){
 const ax=-6*(height(x+.055,s)-height(x-.055,s))/.11
 const as=-6*(height(x,s+.055)-height(x,s-.055))/.11
 const speed=Math.hypot(vx,vs)
 const apron=s>13&&s<24
 const resistance=apron ? .22 : 1.52
 const bank=bankHeight(x,s)
 const onBank=Math.min(1,Math.max(0,bank-.09)*3)
 const drag=resistance+speed*(apron ? .53 : .1)+onBank*(.8+speed*.42)
 vx+=ax*dt;vs+=as*dt
 const next=Math.hypot(vx,vs)
 // No gain on an ascending bank, even where the course itself descends.
 const climbing=onBank>0&&bankHeight(x+vx*dt,s+vs*dt)>bank
 const limit=climbing?Math.min(speed,next):next
 const scale=Math.max(0,limit-drag*dt)/(next||1)
 return {vx:vx*scale,vs:vs*scale,rest:speed<.075&&(scale===0||Math.hypot(ax,as)<=resistance+.035)}
}
