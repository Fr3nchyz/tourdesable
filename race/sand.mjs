import {ramp} from './chantier.mjs'
import {towers,wet,center,width,course,wall,loose,trap} from './race.mjs'

// The crest is a physical location, never a reflecting wall. Gravity
// and friction decide whether a shot reaches the far side.
export function overCrest(x,s){
 return Math.abs(x-center(s))>width(s)+.79+(x>center(s)?trap(s)*.92:0)
}

// Remove all velocity into the sand. A grazing hit can slide along it.
export function archContact(x,s,vx,vs,dt){
 if(course===4){
  for(const [d,side] of towers){
   if(Math.abs(s-d)>1.22)continue
   const cx=center(d)+side*1.18,dx=x-cx,dz=s-d,r=Math.hypot(dx,dz)
   if(r>=1.22)continue
   const nx=r?dx/r:0,nz=r?dz/r:-1,dot=Math.min(0,vx*nx+vs*nz)
   return {x:cx+nx*1.22,s:d+nz*1.22,vx:(vx-dot*nx)*.48,vs:(vs-dot*nz)*.48,impact:-dot}
  }
  return null
 }
 if(course===1||course===3)return null
 if(course===2){
  if(s<21||s>27)return null
  // Bucket rim and the outer foot of its handle.
  for(const [cx,r] of [[-.76,1.69],[2.44,.42]]){
   const dx=x-cx,ds=s-24,len=Math.hypot(dx,ds)
   if(len>=r)continue
   const nx=dx/(len||1),ns=ds/(len||1),dot=Math.min(0,vx*nx+vs*ns)
   return {x:cx+nx*r,s:24+ns*r,vx:(vx-1.15*dot*nx)*.63,vs:(vs-1.15*dot*ns)*.63,impact:-dot}
  }
  return null
 }
 const gate=course===5?38:13
 const offset=x-center(gate)
 if(s<=gate-1.15||s>=gate+1.12||Math.abs(offset)<=1.09)return null
 const oldS=s-vs*dt
 if(oldS<=gate-1.15||oldS>=gate+1.12)
  return {x,s:oldS<=gate-1.15?gate-1.151:gate+1.121,vx:vx*.32,vs:0,impact:Math.abs(vs)}
 return {x:center(gate)+Math.sign(offset)*1.089,s,vx:0,vs:vs*.42,impact:Math.abs(vx)}
}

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
 const apron=course===0&&s>13&&s<24
 const express=course===2&&s>20&&s<30&&Math.abs(x-1.49)<.28
 const blade=course===5&&ramp(x,s)>.02
 const resistance=(blade ? .6 : apron ? .22 : express ? .28 : 1.52)+1.26*wet(x,s)+loose(x,s)*(course===2?9:4.5)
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
