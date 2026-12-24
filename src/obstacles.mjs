// Fixed obstacles. Each returns the corrected position and velocity of a marble
// that touches it, or null. Contacts remove all velocity into the obstacle.

// A gateway at `gate` with solid side walls. A grazing hit can slide along them.
export const gateway=gate=>(x,s,vx,vs,dt,center)=>{
 const offset=x-center(gate)
 if(s<=gate-1.15||s>=gate+1.12||Math.abs(offset)<=1.09)return null
 const oldS=s-vs*dt
 if(oldS<=gate-1.15||oldS>=gate+1.12)
  return {x,s:oldS<=gate-1.15?gate-1.151:gate+1.121,vx:vx*.32,vs:0,impact:Math.abs(vs)}
 return {x:center(gate)+Math.sign(offset)*1.089,s,vx:0,vs:vs*.42,impact:Math.abs(vx)}
}

export const towers=[[15,-1],[20,1],[34,1],[39,-1],[55,1],[60,-1],[70,1]]
export function towerContact(x,s,vx,vs,dt,center){
 for(const [d,side] of towers){
  if(Math.abs(s-d)>1.22)continue
  const cx=center(d)+side*1.18,dx=x-cx,dz=s-d,r=Math.hypot(dx,dz)
  if(r>=1.22)continue
  const nx=r?dx/r:0,nz=r?dz/r:-1,dot=Math.min(0,vx*nx+vs*nz)
  return {x:cx+nx*1.22,s:d+nz*1.22,vx:(vx-dot*nx)*.48,vs:(vs-dot*nz)*.48,impact:-dot}
 }
 return null
}

// Bucket rim and the outer foot of its handle.
export function bucketContact(x,s,vx,vs){
 if(s<21||s>27)return null
 for(const [cx,r] of [[-.76,1.69],[2.44,.42]]){
  const dx=x-cx,ds=s-24,len=Math.hypot(dx,ds)
  if(len>=r)continue
  const nx=dx/(len||1),ns=ds/(len||1),dot=Math.min(0,vx*nx+vs*ns)
  return {x:cx+nx*r,s:24+ns*r,vx:(vx-1.15*dot*nx)*.63,vs:(vs-1.15*dot*ns)*.63,impact:-dot}
 }
 return null
}
