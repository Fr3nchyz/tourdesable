require('node:fs').mkdirSync('captures',{recursive:true})
const es=require('esbuild'),fs=require('fs'),{chromium}=require('playwright')
const harness=`
window.circuitList=routes
window.tryJump=([index,speed,wide])=>{
 countPlayers=1;first=5;length=1;newEvent(false)
 const {lip,lane}=jumps[index]
 active().x=wide?-lane:lane;active().s=lip-3;begin()
 vx=0;vs=speed;runTime=0;grooves.launch();rolling=true
 let lift=0,landing=0
 for(let i=0;rolling&&i<2550;i++){
  const before=flight
  physics(1/150)
  if(flight)lift=Math.max(lift,flight.y-height(x,s))
  if(before&&!flight)landing=s-lip
 }
 if(rolling)throw Error('unresolved jump')
 return {lift,landing,travel:s-lip+3}
}
window.shortShot=()=>{vx=0;vs=3.4;runTime=0;grooves.launch();rolling=true;skipShot()}
window.soloTest=id=>{countPlayers=1;first=id;length=1;newEvent(false);return window.raceStage(1)}
window.atStage=([id,d])=>{countPlayers=2;first=id;length=1;newEvent(false);race.players[0].s=d;race.players[0].x=center(d);begin()}
window.simulate=n=>{
 countPlayers=n;first=0;length=1;newEvent(false);return window.raceStage(n)}
// Record the airborne frames of a lap over the shovels, then replay each one.
window.leapGhost=()=>{
 window.leap=true;window.air=[]
 const result=window.soloTest(5);window.leap=false
 const saved=replay=book.read(5);race.ended=false;panel.hidden=true
 let worst=0
 for(const [round,tick,lift] of window.air){
  race.round=round;ticks=tick;x=s=0;drawGhost()
  worst=Math.max(worst,Math.abs(ghost.position.y-height(ghost.position.x,-ghost.position.z)-R-lift))
 }
 return {result,frames:window.air.length,peak:Math.max(...window.air.map(a=>a[2])),worst}
}
// Marbles left in mid-track before each crossing, flicked at every phase of the crabs.
window.crabs=()=>{
 const id=circuitList.findIndex(c=>c.crabs),report=[]
 countPlayers=1;first=id;length=1
 const idle=n=>{for(let i=0;i<n;i++)walkCrabs(1/150)}
 const shoot=(d,pace,angle,phase,mode)=>{
  crabs=mode==='empty'?[]:makeCrabs(circuit)
  x=lastX=center(d);s=lastS=d;rolling=false;marble.visible=true;exitMark=placing=null;crossed=false;stillTime=runTime=0
  panel.hidden=true;blocked=false;idle(phase)
  vx=pace*Math.sin(angle);vs=pace*Math.cos(angle);grooves.launch();rolling=true;msg.textContent=''
  let out=false
  for(let i=0;i<2600&&rolling;i++){physics(1/150);if(exitMark)out=true}
  if(rolling)throw Error('unresolved crab shot')
  return {out,hit:msg.textContent.includes('crabe'),s}
 }
 newEvent(false)
 for(const d of [13.6,33,54]){
  const row={d,shots:0,hits:0,forcedOut:0}
  for(const pace of [4,6,8,10])for(const angle of [0,.12,-.12]){
   const alone=shoot(d,pace,angle,0,'empty');let hits=0,clean=0
   for(let phase=0;phase<1500;phase+=125){
    const r=shoot(d,pace,angle,phase);row.shots++
    if(r.hit){hits++;row.hits++;if(r.out&&!alone.out)row.forcedOut++}else clean++
   }
   if(!clean)throw Error('no gap at '+[d,pace,angle])
  }
  if(!row.hits)throw Error('harmless crossing at '+d)
  report.push(row)
 }
 if(report.some(r=>r.forcedOut))throw Error('crab forced a marble out '+JSON.stringify(report))
 // A skipped shot ends exactly like a watched one.
 const play=skip=>{
  newEvent(false);active().s=13.6;active().x=center(13.6);begin();idle(300)
  vx=0;vs=6;runTime=0;grooves.launch();rolling=true
  for(let i=0;i<20;i++)physics(1/150)
  if(skip)skipShot()
  else{for(let i=0;rolling&&i<2550;i++)physics(1/150);if(placing)placementFrame(placing.time+800)}
  return JSON.stringify([x,s,race.players,crabs])
 }
 if(play(true)!==play(false))throw Error('skip changed a crab shot')
 // Crabs keep clear of riders parked on their paths.
 countPlayers=6;newEvent(false)
 race.players.forEach((p,i)=>{const c=crabs[i%crabs.length];p.s=c.s;p.x=center(c.s)+(i%2?.9:-.9)})
 begin();for(const c of crabs)c.u=c.dir*-2.6
 let nearest=9;const moved=crabs.map(c=>c.steps)
 for(let i=0;i<9000;i++){walkCrabs(1/150);if(i>900)for(const c of crabs)for(const r of riders)if(r.p.visible)nearest=Math.min(nearest,hypot(r.x-center(c.s)-c.u,r.s-c.s))}
 if(nearest<.9||crabs.some((c,i)=>c.steps-moved[i]<1))throw Error('parked riders '+nearest)
 const races=[1,2,6].map(n=>{countPlayers=n;first=id;newEvent(false);return window.raceStage(n)})
 const saved=book.read(id)
 if(saved.paths.length!==saved.score)throw Error('ghost path')
 return {report,nearest,races}
}
window.raceStage=n=>{
 let injuries=0,steps=0
 const seen=new Set()
 while(!race.ended&&steps++<220){
   const name=section(s)
   if(!seen.has(name)){seen.add(name);console.log(name,Math.round(s))}
   const aim=course===2&&s>11&&s<25?1.51-x:center(s+5)-x+Math.sin(steps*2.3)*.61
   const angle=Math.atan2(aim,5)
   const shovel=window.leap&&jumps.find(j=>s<j.lip-.3&&s>j.lip-9),near=window.leap&&s>20&&s<37,ahead=Math.min(38,s+4)
   const line=near?Math.atan2(center(ahead)-x,ahead-s):shovel?Math.atan2(shovel.lane-x,Math.max(.5,shovel.lip-1.5-s)):angle
   const pace=near?4.5:shovel?8:6.15
   vx=pace*Math.sin(line);vs=pace*Math.cos(line);runTime=0;grooves.launch();rolling=true
   for(let i=0;i<2500&&rolling;i++){physics(1/150);if(window.leap&&flight)window.air.push([race.round,ticks,flight.y-height(x,s)])}
   if(placing)placementFrame(placing.time+810)
   if(rolling)throw Error('stuck')
   if(!panel.hidden&&document.querySelector('#edge')){injuries++;document.querySelector('#edge').click()}
   if(n>1&&!race.ended)document.querySelector('#next').click()
 }
 if(!race.ended)throw Error('incomplete '+JSON.stringify(race))
 const summary={n,steps,injuries,round:race.round,results:ranks(race).map(p=>p.s)}
 if(!document.querySelector('#again,#continueStage'))throw Error('missing podium')
 return summary
}
`
const js=es.buildSync({stdin:{contents:fs.readFileSync('src/scene.js','utf8')+harness,resolveDir:process.cwd()+'/src'},bundle:true,write:false,loader:{'.jpg':'dataurl'}}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1050,height:620}})
 page.on('pageerror',e=>{throw e});page.on('console',m=>{if(m.type()==='log')console.log(m.text())})
 await page.goto('file://'+process.cwd()+'/src/template.html')
 await page.addScriptTag({content:js})
 if(process.argv.includes('--jump')){
  await page.click('[data-route="5"]')
  await page.screenshot({path:'captures/works-menu.png'})
  await page.click('#tour')
  if(await page.locator('[data-route="5"]').count())throw Error('extra entered Tour')
  for(const id of [0,1])for(const [speed,wide] of [[6,false],[8,false],[8,true]]){
   const r=await page.evaluate(args=>window.tryJump(args),[id,speed,wide])
   console.log(id,speed,wide,r)
   const clears=r.landing>=[3,4.4][id]
   if(wide?r.lift!==0:!(r.lift>.8)||speed===8&&!clears)throw Error('jump '+id+' at '+speed)
  }
  return
 }
 if(process.argv.includes('--crabs')){
  for(const d of [13,33,54]){await page.evaluate(d=>window.atStage([6,d]),d);await page.waitForTimeout(500);await page.screenshot({path:'captures/crabs'+d+'.png'})}
  console.log(JSON.stringify(await page.evaluate(()=>window.crabs()),null,1))
  return
 }
 if(process.argv.includes('--ghost')){
  const assert=require('node:assert/strict')
  const result=await page.evaluate(()=>window.soloTest(0))
  await page.reload();await page.addScriptTag({content:js})
  await page.click('#continue')
  assert.equal(await page.inputValue('#count'),'1')
  assert.ok((await page.innerText('.record')).includes('Best '+result.round))
  await page.click('#start')
  if(await page.isVisible('#skip'))await page.click('#skip')
  await page.waitForFunction(()=>document.querySelector('#gap').textContent.includes('Ghost'))
  await page.evaluate(()=>window.shortShot())
  await page.waitForFunction(()=>document.querySelector('#gap').textContent.includes('behind'))
  await page.screenshot({path:'captures/ghost.png'})
  console.log(await page.innerText('#gap'))
  const flown=await page.evaluate(()=>window.leapGhost())
  console.log(flown)
  assert.ok(flown.frames>50&&flown.peak>.5&&flown.worst<.1)
  return
 }
 if(process.argv.includes("--works")){for(const d of [12,32,50]){await page.evaluate(d=>window.atStage([5,d]),d);await page.waitForTimeout(600);await page.screenshot({path:"captures/works"+d+".png"})} console.log(await page.evaluate(()=>window.soloTest(5)));return}
 if(process.argv.includes("--solo")){for(let id=0;id<7;id++) console.log(await page.evaluate(id=>window.soloTest(id),id));return}
 if(process.argv.includes("--grand")){await require('./grand.cjs')(page);return}
 for(const d of [10,11.9,13,14,16,25,39,49,74]){
  await page.evaluate(d=>window.atStage([0,d]),d)
  await page.waitForTimeout(400)
  await page.screenshot({path:'captures/stage'+d+'.png'})
 }
 for(const n of [1,2,4,6]){
 console.log(await page.evaluate(n=>window.simulate(n),n))
 await page.waitForTimeout(1450);await page.screenshot({path:'captures/podium'+n+'.png'})
 if(n===6){await page.setViewportSize({width:390,height:760});await page.waitForTimeout(550);await page.screenshot({path:'captures/prize-phone.png'})}
 await page.click('#again');await page.locator('#ring').waitFor()
 }
 }finally{await b.close()}
})()
