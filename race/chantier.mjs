export const jumps=[{lip:18,lane:1,span:3},{lip:56,lane:-1,span:4.4}]
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export function ramp(x,s){
 const {lip,lane}=jumps[s<36?0:1]
 const d=s-lip
 if(d< -3||d>1.5)return 0
 return .81*smooth((1.36-Math.abs(x-lane))/.58)*(d<=0?(1+d/3)**2:1-smooth(d/1.5))
}
export function gravel(x,s){
 const {lip,lane,span}=jumps[s<36?0:1]
 const d=s-lip
 return smooth((1.55-Math.abs(x-lane))/.55)*smooth((d-.6)/.7)*smooth((span-d)/.6)
}
export function takeoff(x,oldS,s,vx,vs){
 const {lip,lane}=jumps[s<36?0:1]
 if(oldS>=lip||s<lip||Math.abs(x-lane)>.8)return null
 // Project the surface speed onto the blade's tangent at its lip.
 const scale=Math.hypot(vx,vs)/Math.hypot(vx,vs,.54*vs)
 return {vx:vx*scale,vs:vs*scale,vy:.54*vs*scale}
}
