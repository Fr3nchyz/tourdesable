// Runs the independent browser checks side by side, four at a time.
const {spawn}=require('node:child_process'),path=require('node:path')
const queue=[['smoke'],['bank-check'],['audio-check'],['simulate'],['simulate','--solo'],['simulate','--jump'],['simulate','--works'],['simulate','--ghost'],['simulate','--grand']]
let failed=0
const run=([name,...args])=>new Promise(done=>{
 const began=Date.now(),child=spawn(process.execPath,[path.join(__dirname,name+'.cjs'),...args],{cwd:path.join(__dirname,'..'),timeout:180000})
 let log='';for(const pipe of [child.stdout,child.stderr])pipe.on('data',d=>log+=d)
 child.on('close',code=>{
  if(code!==0){failed++;console.log(log)}
  console.log((code===0?'pass ':'FAIL ')+[name,...args].join(' ')+' · '+((Date.now()-began)/1000).toFixed(1)+'s');done()
 })
})
const worker=async()=>{while(queue.length)await run(queue.shift())}
Promise.all(Array.from({length:4},worker)).then(()=>{process.exitCode=failed?1:0})
