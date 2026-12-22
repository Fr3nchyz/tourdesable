import {grooveSteering} from './grooves.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
const depth=new Float32Array(391*1621)
const g=grooveSteering(depth,()=>0)
const dt=1/150
function layTrack(){
 for(let n=0;n<depth.length;n++){
   const x=Math.abs((n%391-195)*24/390)
   depth[n]=x<.29?.069*(.5+.5*Math.cos(Math.PI*x/.29)):0
 }
}
test('shot ignores its own fresh track',()=>{
 depth.fill(0);g.launch();layTrack()
 assert.equal(g.angle(.12,0,0,4,dt),0)
})
test('glancing shots deflect slightly, crossings escape, slow shots are free',()=>{
 layTrack()
 function shoot(x,vx,vs,enabled){
  g.launch()
  let s=0,total=0
  for(let i=0;i<150;i++){
   const a=enabled?g.angle(x,s,vx,vs,dt):0
   total+=Math.abs(a)
   const c=Math.cos(a),b=Math.sin(a)
   ;[vx,vs]=[vx*c+vs*b,vs*c-vx*b]
   x+=vx*dt;s+=vs*dt
  }
  assert.ok(total<=Math.PI/120+1e-9)
  return x
 }
 const flat=shoot(.12,0,4,false),near=shoot(.12,0,4,true),across=shoot(-1,2,4,true)
 console.log({flat,near,across})
 assert.ok(near<flat&&near>.02)
 assert.ok(Math.abs(across-1)<.025)
 assert.equal(shoot(.12,0,.5,true),.12)
 assert.equal(shoot(1,0,4,true),1)
})
