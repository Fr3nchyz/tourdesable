// Use the same curved grid as the terrain. Freeze the depth at launch so
// the marble cannot steer itself with the track it is still cutting.
export function grooveSteering(depth,center){
  const previous=new Float32Array(depth.length)
  let remaining=0
  function row(j,x){
    const u=(x-center(108-j*116/1620)+12)*390/24
    const i=Math.floor(u),n=j*391+i
    return previous[n]+(u-i)*(previous[n+1]-previous[n])
  }
  function sample(x,s){
    const v=(108-s)*1620/116,j=Math.floor(v)
    return row(j,x)*(1-v+j)+row(j+1,x)*(v-j)
  }
  return {
    launch(){previous.set(depth);remaining=1.5*Math.PI/180},
    angle(x,s,vx,vs,dt){
      const speed=Math.hypot(vx,vs)
      if(speed<.65||!remaining)return 0
      // Compare the two sides of the contact patch. Crossings mostly cancel.
      const dx=.13*vs/speed,ds=-.13*vx/speed
      const slope=(sample(x+dx,s+ds)-sample(x-dx,s-ds))/.26
      const fade=Math.min(1,(speed-.65)/1.1)
      const limit=Math.min(remaining,.047*dt)
      const turn=Math.max(-limit,Math.min(limit,.9*slope*fade*dt/speed))
      remaining-=Math.abs(turn)
      return turn
    }
  }
}
