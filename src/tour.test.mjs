import test from 'node:test'
import assert from 'node:assert/strict'
import {award,itinerary} from './tour.mjs'
import {useCourse,center,width,wall,loose} from './race.mjs'
import {surfaceStep,archContact} from './sand.mjs'

test('each opening circuit rotates through the five distinct stages',()=>{
 for(let first=0;first<5;first++){
  assert.deepEqual(itinerary(first,1),[first])
  const order=[first,(first+1)%5,(first+2)%5,(first+3)%5,(first+4)%5]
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

test('the full championship has five distinct finish lines and no route repeats',()=>{
 for(let first=0;first<5;first++){
  const stages=itinerary(first,5)
  assert.equal(new Set(stages).size,5)
  for(const id of stages){
   useCourse(id)
   assert.equal(center(80),0)
   assert.ok(width(80)>3)
  }
 }
})
test('tower hits absorb forward speed and the opposite lane stays clear',()=>{
 useCourse(4)
 const x=center(15)
 assert.equal(archContact(x+1,14,0,6,.01),null)
 assert.equal(archContact(x-1.18,14,0,6,.01).vs,0)
})
test('the port slows the wet centre and the bucket punishes missed lines',async()=>{
 const {roll}=await import('./sand.mjs')
 const speed=x=>roll(x,22,0,5,()=>0,.01).vs
 useCourse(3)
 assert.ok(speed(center(22))<speed(center(22)+1.65))
 useCourse(2)
 assert.ok(speed(1.49)>speed(-2.8))
 assert.ok(speed(-2.8)>speed(1.96))
})

test('the bunker drops below the shoulder but leaves both clean lines level',async()=>{
 const {bunker}=await import('./race.mjs')
 useCourse(2)
 assert.equal(bunker(1.49,24),0)
 assert.equal(bunker(-2.8,24),0)
 assert.equal(bunker(3,24),.21)
 assert.equal(bunker(3,31),0)
 useCourse(0)
 assert.equal(bunker(3,24),0)
})
test('only powerful flicks trade accuracy for range',async()=>{
 const {flickPower,roll}=await import('./sand.mjs')
 assert.deepEqual(flickPower(7,1),{speed:7,angle:0})
 const max=flickPower(20,1)
 assert.ok(max.angle>0&&max.angle<=Math.PI/72)
 assert.equal(flickPower(20,-1).angle,-max.angle)
 function distance(v,x,s){
  let d=0
  for(let i=0;v>.01&&i<2000;i++){
   v=roll(x,s,0,v,()=>0,1/150).vs
   d+=v/150
  }
  return d
 }
 useCourse(2)
 const gain=distance(max.speed,0,18)/distance(8.6,0,18)
 assert.ok(gain>1.2&&gain<1.4)
 useCourse(3)
 const ratio=distance(6,2,14)/distance(6,3.7,14)
 assert.ok(ratio>.59&&ratio<.8)
})
