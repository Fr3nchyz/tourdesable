import test from 'node:test'
import assert from 'node:assert/strict'
import {award,itinerary} from './tour.mjs'
import {useCourse,center,width,wall,loose} from './race.mjs'
import {surfaceStep,archContact} from './sand.mjs'

test('each opening circuit rotates through the three stages before return visits',()=>{
 for(let first=0;first<3;first++){
  assert.deepEqual(itinerary(first,1),[first])
  const order=[first,(first+1)%3,(first+2)%3,(first+1)%3,first]
  for(const length of [3,4,5])assert.deepEqual(itinerary(first,length),order.slice(0,length))
 }
})
test('tied riders beat the same rivals and carry points when the starter rotates',()=>{
 const points={},a={kit:1,s:81},b={kit:3,s:81.001},c={kit:5,s:79}
 assert.deepEqual(award([a,b,c],8,points).map(p=>p.total),[1,1,0])
 c.s=82
 assert.deepEqual(award([b,c,a],9,points).map(p=>p.total),[2,1,1])
 assert.equal(points[5],2)
})
test('solo total includes all penalty rounds',()=>{
 const totals={},player={kit:0}
 award([player],12,totals)
 assert.equal(award([player],9,totals)[0].total,21)
})
test('a steep bank spends horizontal travel on height',()=>{
 for(const slope of [0,.2,1,3,5]){
  const f=surfaceStep(x=>slope*x,0,0,.04,.03)
  const distance=f*Math.hypot(.04,.03,.04*slope)
  assert.ok(distance<=.050001&&distance>.04998)
 }
})
test('open dune sections and high turn affect the right bank',()=>{
 useCourse(1)
 for(const d of [14,59]){
  const x=center(d)+width(d)
  assert.equal(loose(x,d),1)
  assert.equal(wall(x,d),0)
  assert.ok(wall(center(d)-width(d),d)>0)
 }
 assert.ok(wall(center(43)+width(43),43)>1.5)
})
test('beach shortcut clears the bucket and handle foot',()=>{
 useCourse(2)
 for(const x of [-.5,2.4])assert.ok(archContact(x,24,0,5,.01))
 for(const x of [-2.8,1.5])assert.equal(archContact(x,24,0,5,.01),null)
})
