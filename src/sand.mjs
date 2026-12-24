import {wet,center,width,circuit,wall,loose,trap} from './race.mjs'

// The crest is a physical location, never a reflecting wall. Gravity
// and friction decide whether a shot reaches the far side.
export function overCrest(x,s){
 return Math.abs(x-center(s))>width(s)+.79+(x>center(s)?trap(s)*.92:0)
}

export const contact=(x,s,vx,vs,dt)=>circuit.contact?.(x,s,vx,vs,dt,center)??null

// Resolve gravity before friction so a marble can roll back through zero.
// Filter out the tiny visual peaks. A bank may redirect a shot but it
// cannot return more downhill energy than the smooth channel provides.
export function bankHeight(x,s){
 const u=Math.abs(x-center(s)),w=width(s)
 const t=Math.max(0,Math.min(1,(u-w+.48)/1.22))
 return .12*Math.min(1,u/w)**2+wall(x,s)*t*t*(3-2*t)
}
export function roll(x,s,vx,vs,height,dt){
 const ax=-6*(height(x+.055,s)-height(x-.055,s))/.11
 const as=-6*(height(x,s+.055)-height(x,s-.055))/.11
 const speed=Math.hypot(vx,vs)
 const [plain,perSpeed]=circuit.surface?.(x,s)??[1.52,.1]
 const resistance=plain+1.26*wet(x,s)+loose(x,s)*(circuit.looseDrag??4.5)
 const bank=bankHeight(x,s)
 const onBank=Math.min(1,Math.max(0,bank-.09)*3)
 const drag=resistance+speed*perSpeed+onBank*(.8+speed*.42)
 vx+=ax*dt;vs+=as*dt
 const next=Math.hypot(vx,vs)
 // No gain on an ascending bank, even where the course itself descends.
 const climbing=onBank>0&&bankHeight(x+vx*dt,s+vs*dt)>bank
 const limit=climbing?Math.min(speed,next):next
 const scale=Math.max(0,limit-drag*dt)/(next||1)
 return {vx:vx*scale,vs:vs*scale,rest:speed<.075&&(scale===0||Math.hypot(ax,as)<=resistance+.035)}
}

// Velocity describes distance along the sand. Solve for the horizontal
// fraction that fits this step, including the change in elevation.
export function surfaceStep(height,x,s,dx,ds){
 const length2=dx*dx+ds*ds
 if(length2===0)return 0
 const y=height(x,s)
 let lo=0,hi=1
 if(Math.abs(height(x+dx,s+ds)-y)<.001*Math.sqrt(length2))return 1
 for(let i=0;i<14;i++){
  const f=(lo+hi)/2,dy=height(x+dx*f,s+ds*f)-y
  if(f*f*length2+dy*dy>length2)hi=f
  else lo=f
 }
 return lo
}

// Reserve the top of the gesture range for power shots.
export function flickPower(raw,scatter){
 const base=Math.min(8.6,raw)
 const boost=Math.max(0,(base-7)/1.6)**2
 return {speed:base+1.45*boost,angle:scatter*boost*Math.PI/72}
}
