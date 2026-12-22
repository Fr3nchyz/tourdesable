import test from 'node:test'
import assert from 'node:assert/strict'
import {bankContact,roll} from './sand.mjs'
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
test('both banks contain glancing impacts, only the low bank permits escape',()=>{
 for(const side of [-1,1]){
  const s=16,x=center(s)+side*(width(s)+.34)
  const hit=bankContact(x,s,side*3,1)
  assert.ok(!hit.outside&&hit.vx*side<0)
  assert.equal(bankContact(x,s,side*8,0).outside,side<0)
 }
})
test('red side contains maximum-speed hits throughout the stage and dissipates energy',()=>{
 for(let s=0;s<=80;s+=.25){
  const hit=bankContact(center(s)+width(s)+.33,s,8.6,0)
  assert.equal(hit.outside,false)
  assert.ok(Math.hypot(hit.vx,hit.vs)<8.6)
 }
})
