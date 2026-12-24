require('node:fs').mkdirSync('captures',{recursive:true})
const es=require('esbuild'),fs=require('fs'),{chromium}=require('playwright')
const harness=`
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
 if(process.argv.includes("--solo")){for(let id=0;id<6;id++) console.log(await page.evaluate(id=>window.soloTest(id),id));return}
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
