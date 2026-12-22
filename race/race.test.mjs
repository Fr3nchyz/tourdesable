import test from 'node:test'
import assert from 'node:assert/strict'
import {createRace,settle,advance,ranks,score,FINISH,center,width} from './race.mjs'
const race=n=>createRace(Array.from({length:n},(_,i)=>({name:String(i)})))
for(let n=2;n<=6;n++)test(n+' riders get the full closing round',()=>{
 const r=race(n)
 for(let i=0;i<n;i++){
  assert.equal(r.ended,false);assert.equal(r.index,i)
  settle(r,0,FINISH+i);advance(r)
 }
 assert.equal(r.ended,true);assert.equal(ranks(r)[0].name,String(n-1))
})
test('return preserves mark and edge costs exactly one turn',()=>{
 const r=race(2),x=r.players[0].x
 settle(r,7,5,'return');assert.equal(r.players[0].x,x);advance(r)
 settle(r,7,7,'edge');assert.ok(r.players[1].x-center(7)<width(7));advance(r)
 assert.deepEqual(advance(r),['1']);assert.equal(r.round,3);advance(r);assert.equal(r.index,1)
})
test('everyone recovering skips a round and play continues',()=>{
 const r=race(2);settle(r,-4,6,'edge');advance(r);settle(r,-4,6,'edge')
 assert.equal(advance(r).length,2);assert.equal(r.round,3);assert.ok(r.players[1].s<6)
})
test('injury in closing round consumes the opportunity',()=>{
 const r=race(2);advance(r);settle(r,4,9,'edge');advance(r)
 settle(r,0,81);advance(r);assert.equal(r.ended,true)
})
test('tied marks share a place',()=>assert.equal(score({s:81.001}),score({s:81.004})))
