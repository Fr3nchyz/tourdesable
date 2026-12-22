import test from 'node:test'
import assert from 'node:assert/strict'
import {overCrest,archContact,bankHeight,roll} from './sand.mjs'
import {center,width,rise} from './race.mjs'
test('rolling slowly beyond arch picks up speed, flat ground stops',()=>{
 let s=15,v=.08
 for(let i=0;i<300;i++){
  const result=roll(center(s),s,0,v,(_,d)=>rise(d),1/150)
  assert.equal(result.rest,false)
  v=result.vs;s+=v/150
 }
 assert.ok(s>15.5&&v<1.2)
 assert.ok(roll(center(30),30,0,.01,(_,d)=>rise(d),1/150).rest)
})
test('gravity brings a slow uphill shot back',()=>{
 assert.ok(roll(center(39),39,0,0,(_,d)=>rise(d),1/150).vs<0)
})
function launch(speed){
 let s=93,x=center(s),vx=speed,vs=0,peak=-Infinity
 for(let i=0;i<1100;i++){
  const before=Math.hypot(vx,vs),b=bankHeight(x,s)
  const r=roll(x,s,vx,vs,bankHeight,1/150)
  vx=r.vx;vs=r.vs;x+=vx/150;s+=vs/150
  if(bankHeight(x,s)>b&&b>.09)assert.ok(Math.hypot(vx,vs)<=before+1e-8)
  peak=Math.max(peak,x-width(s))
  if(overCrest(x,s)||r.rest)break
 }
 return {peak,vx,x,s}
}
test('a moderate shot slows on the high bank then returns',()=>{
 const r=launch(5)
 assert.ok(r.peak>0&&r.x<width(r.s)-.4)
})
test('a strong shot clears the high bank without reversing',()=>{
 const r=launch(8.6)
 assert.ok(overCrest(r.x,r.s)&&r.vx>0)
})
test('arch absorbs direct hits from either side and slows a scrape',()=>{
 const x=center(13)+1.3
 assert.equal(archContact(x,11.86,0,6,1/150).vs,0)
 assert.equal(archContact(x,14.1,0,-6,1/150).vs,0)
 const scrape=archContact(x,13,3,4,1/150)
 assert.equal(scrape.vx,0);assert.ok(scrape.vs>0&&scrape.vs<2)
 assert.equal(archContact(center(13),13,0,5,1/150),null)
})
test('a marble held by static friction near the high crest settles immediately',()=>{
 const s=1,x=center(s)+width(s)+.67
 const surface=(x,s)=>rise(s)+bankHeight(x,s)
 const motion=roll(x,s,0,0,surface,1/150)
 assert.equal(Math.hypot(motion.vx,motion.vs),0)
 assert.equal(motion.rest,true)
})
