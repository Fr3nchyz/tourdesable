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
 if(outward>escape)return {outside:true}
 return {outside:false,x:center(s)+side*edge,vx:vx-1.24*outward*nx,vs:vs-1.24*outward*ns}
}

// Resolve gravity before friction so a marble can roll back through zero.
export function roll(x,s,vx,vs,height,dt){
 const ax=-6*(height(x+.055,s)-height(x-.055,s))/.11
 const as=-6*(height(x,s+.055)-height(x,s-.055))/.11
 const speed=Math.hypot(vx,vs)
 const apron=s>13&&s<24
 const resistance=apron ? .22 : 1.52
 const drag=resistance+speed*(apron ? .53 : .1)
 vx+=ax*dt;vs+=as*dt
 const scale=Math.max(0,1-drag*dt/(Math.hypot(vx,vs)||1))
 return {vx:vx*scale,vs:vs*scale,rest:speed<.075&&Math.hypot(ax,as)<=resistance+.035}
}
