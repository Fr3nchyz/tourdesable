// Crabs walk sideways between the banks. They advance in fixed steps, whether
// or not a marble is rolling, so a skipped shot ends exactly like a watched one.
export const TOUCH=.785
const CLEAR=.95
export const makeCrabs=circuit=>(circuit.crabs??[]).map(({s,from,dir,speed})=>({s,u:from,dir,speed,wait:0,steps:0}))

// `parked` holds the marbles and riders at rest. A crab turns back before one.
export function walk(crabs,dt,parked,center,width){
 for(const c of crabs){
  if(c.wait>0){c.wait-=dt;continue}
  const u=c.u+c.dir*c.speed*dt,x=center(c.s)+u
  const blocked=parked.some(p=>(p.x-x)*c.dir>0&&Math.hypot(p.x-x,p.s-c.s)<CLEAR)
  if(blocked||u*c.dir>width(c.s)-.5){c.dir=-c.dir;c.wait=.45;continue}
  c.u=u;c.steps+=c.speed*dt
 }
}

// A crab soaks up most of a shot and nudges the marble the way it was walking.
// The speed limit keeps a marble hit in mid-track from reaching the edge.
export function pinch(crabs,x,s,vx,vs,center){
 for(const c of crabs){
  const cx=center(c.s)+c.u,dx=x-cx,ds=s-c.s,d=Math.hypot(dx,ds)
  if(d>=TOUCH)continue
  const nx=d?dx/d:0,ns=d?ds/d:-1,pace=c.wait>0?0:c.dir*c.speed
  const inward=Math.min(0,(vx-pace)*nx+vs*ns)
  vx=(vx-1.2*inward*nx)*.5+pace*.5;vs=(vs-1.2*inward*ns)*.5
  const scale=Math.min(1,2.4/(Math.hypot(vx,vs)||1))
  // It backs off, so it can never push a marble along.
  c.dir=dx>0?-1:1;c.wait=.6
  return {x:cx+nx*TOUCH,s:c.s+ns*TOUCH,vx:vx*scale,vs:vs*scale,impact:-inward}
 }
 return null
}
