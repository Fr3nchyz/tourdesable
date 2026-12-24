import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeCrabs,walk,pinch,TOUCH} from './crabs.mjs'
import {circuits} from './circuits.mjs'
import {itinerary} from './tour.mjs'
const center=()=>0,width=()=>3
const one=(extra={})=>({s:10,u:0,dir:1,speed:1,wait:0,steps:0,...extra})
test('Les Crabes stays out of the Grand Prix and brings its crabs',()=>{
 const id=circuits.findIndex(c=>c.crabs)
 assert.deepEqual(itinerary(id,1),[id])
 for(let i=0;i<5;i++)assert.ok(!itinerary(i,5).includes(id))
 assert.equal(makeCrabs(circuits[id]).length,5);assert.equal(makeCrabs(circuits[0]).length,0)
})
test('a crab walks from bank to bank and never leaves the floor',()=>{
 const c=one();let low=0,high=0
 for(let i=0;i<150*20;i++){walk([c],1/150,[],center,width);low=Math.min(low,c.u);high=Math.max(high,c.u)}
 assert.ok(high>2.4&&high<=2.5&&low<-2.4&&low>=-2.5)
})
test('a crab turns back before a parked rider and carries on',()=>{
 const c=one({u:-2}),rider={x:0,s:10};let nearest=9,turned=0,dir=c.dir
 for(let i=0;i<150*20;i++){
  walk([c],1/150,[rider],center,width);nearest=Math.min(nearest,Math.abs(c.u))
  if(c.dir!==dir){dir=c.dir;turned++}
 }
 assert.ok(nearest>=.94&&turned>4)
})
test('a crab under a freshly placed marble walks out from under it',()=>{
 const c=one({u:.1}),marble={x:0,s:10}
 for(let i=0;i<150*2;i++)walk([c],1/150,[marble],center,width)
 assert.ok(c.u>1)
})
test('a pinch slows the marble, nudges it along and sends the crab back',()=>{
 const c=one(),hit=pinch([c],.1,10-TOUCH+.05,0,9,center)
 assert.ok(hit.vx>0&&hit.vs<=.5&&Math.hypot(hit.vx,hit.vs)<=2.4+1e-9)
 assert.ok(Math.abs(Math.hypot(hit.x,hit.s-10)-TOUCH)<1e-9)
 assert.equal(c.dir,-1);assert.ok(c.wait>0)
 assert.equal(pinch([one()],1,10,0,9,center),null)
})
