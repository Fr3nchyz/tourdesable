import test from 'node:test'
import assert from 'node:assert/strict'
import {records,medal,targets,tourKey,ghostPoint} from './records.mjs'
test('fewer strokes replace a run, ties and slower runs preserve its replay',()=>{
 const data=new Map(),store={getItem:key=>data.get(key),setItem:(k,v)=>data.set(k,v)}
 const b=records(store)
 b.save(0,{score:13})
 assert.ok(b.save(0,{score:12,paths:[[0,0,100,200]]}))
 assert.equal(b.save(0,{score:12}),false)
 assert.equal(b.save(0,{score:14}),false)
 assert.deepEqual(records(store).read(0).paths,[[0,0,100,200]])
})
test('storage failure preserves session scores',()=>{
 const b=records({getItem(){throw Error()},setItem(){throw Error()}})
 b.save(2,{score:9})
 assert.equal(b.persistent,false)
 assert.equal(b.read(2).score,9)
})
test('Tour records compare identical sets of courses',()=>{
 assert.equal(tourKey([3,4,0,1,2]),tourKey([0,1,2,3,4]))
 assert.notEqual(tourKey([0,1,2]),tourKey([1,2,3]))
})
test('ghost interpolates, waits through penalties and stays at the finish',()=>{
 const paths=[[0,0,10,100],[10,100],[10,100,0,8100]]
 assert.deepEqual(ghostPoint(paths,1,3),[.05,.5])
 assert.deepEqual(ghostPoint(paths,2,300),[.1,1])
 assert.deepEqual(ghostPoint(paths,4,0),[0,81])
})
test('medal thresholds are inclusive',()=>{
 targets.forEach(([a,b,c],id)=>assert.deepEqual([a,b,c,c+1].map(n=>medal(id,n)),['Gold','Silver','Bronze','Unranked']))
})
