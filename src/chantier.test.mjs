import {test} from 'node:test'
import assert from 'node:assert/strict'
import {itinerary,routes} from './tour.mjs'
import {ramp,takeoff,jumps,gravel} from './chantier.mjs'
import {useCourse,center} from './race.mjs'
import {archContact} from './sand.mjs'
test('Le Chantier is available only in single races',()=>{
 assert.deepEqual(itinerary(5,1),[5])
 for(let i=0;i<routes.length;i++)assert.ok(!itinerary(i,5).includes(5))
})
test('both blades convert speed into lift and leave a dry bypass',()=>{
 for(const {lip,lane} of jumps){
  assert.equal(ramp(lane,lip),.81)
  assert.equal(ramp(-lane,lip),0)
  assert.equal(gravel(lane,lip+2),1)
  assert.equal(gravel(-lane,lip+2),0)
  assert.equal(takeoff(-lane,lip-.02,lip,0,8),null)
  const {vx,vs,vy}=takeoff(lane,lip-.02,lip,1,8)
  assert.ok(vy>0&&Math.abs(Math.hypot(vx,vs,vy)-Math.hypot(1,8))<1e-8)
 }
})
test('the bucket opening has solid sides and a clear middle',()=>{
 useCourse(5)
 assert.equal(archContact(center(38),38,0,6,.01),null)
 assert.equal(archContact(center(38)+1.5,36.87,0,6,.01).vs,0)
})
