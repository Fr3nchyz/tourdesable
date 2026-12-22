import {center,width} from './race.mjs'

// The bank runs along a curve. Only motion across its crest can carry
// a marble out. Preserve the speed along the bend on grazing contact.
export function bankContact(x,s,vx,vs){
 const side=Math.sign(x-center(s))
 const edge=width(s)+.31
 if(Math.abs(x-center(s))<=edge)return null
 const slope=(center(s+.05)-center(s-.05)+side*(width(s+.05)-width(s-.05)))/.1
 const nx=side/Math.hypot(1,slope),ns=-slope*nx
 const outward=Math.max(0,vx*nx+vs*ns)
 const crest=side<0?.64:1.15
 const escape=Math.sqrt(2*22*(crest+.13*Math.sin(s*1.4)))
 if(side<0&&outward>escape)return {outside:true}
 return {outside:false,x:center(s)+side*edge,vx:(vx-1.18*outward*nx)*.92,vs:(vs-1.18*outward*ns)*.92,impact:outward}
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
 const drag=resistance+speed*(apron ? .53 : .1)+Math.min(1,Math.max(0,bank-.09)*3)*(.8+speed*.23)
 vx+=ax*dt;vs+=as*dt
 const scale=Math.max(0,1-drag*dt/(Math.hypot(vx,vs)||1))
 return {vx:vx*scale,vs:vs*scale,rest:speed<.075&&Math.hypot(ax,as)<=resistance+.035}
}
