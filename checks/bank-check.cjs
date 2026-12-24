const es=require('esbuild'),fs=require('fs'),{chromium}=require('playwright')
const harness=`
window.measure=()=>{
 countPlayers=1;start()
 let peak=0,run=null,fast=0
 for(let d of [2,16,26,40,55,69])for(let launch of [3,4,5,6,7,8]){
 x=center(d);s=d;vx=launch;vs=0;rolling=true;runTime=0;crossed=false;exitMark=null;stillTime=0;grooves.launch()
 let baseline=0
 for(let i=0;i<450;i++){
 const px=x,ps=s,y=height(x,s),before=hypot(vx,vs)
 physics(1/150)
 const dy=height(x,s)-y,speed=150*hypot(x-px,s-ps,dy)
 if(!rolling||exitMark||vx<0)break
 if(x-center(s)<width(s)-.57)baseline=speed
 if(dy>0&&baseline>0&&speed>baseline&&speed/baseline>peak){peak=speed/baseline;run={d,launch,baseline,speed}}
 if(dy>0&&hypot(vx,vs)>before+.001)fast++
 }
 placing=null;blocked=false
 }
 const lines=[]
 for(const lane of [-2.9,1.49,1.96,3]){
  first=2;length=1;newEvent(false)
  x=lane;s=20;vx=0;vs=6;rolling=true;runTime=0;grooves.launch()
  for(let i=0;i<2500&&rolling;i++)physics(1/150)
  lines.push(s-20)
  placing=null;blocked=false
 }
 for(const [d,lane,pace] of [[20,1.49,6],[20,-.76,6],[37,center(37),1],[0,0,-7],[78,0,5]]){
  const playShot=skip=>{
   newEvent(false)
   active().s=d;active().x=lane;begin()
   vx=0;vs=pace;rolling=true;runTime=0;grooves.launch()
   for(let i=0;i<12;i++)physics(1/150)
   if(skip)document.querySelector('#settle').click()
   else{
    for(let i=0;i<2550&&rolling;i++)physics(1/150)
    if(placing)placementFrame(placing.time+800)
   }
   if(placing||rolling)throw Error('shot unresolved')
   return JSON.stringify([x,s,race.players,race.round,race.ended,exitMark])
  }
  if(playShot(false)!==playShot(true))throw Error('skip changed result at '+d)
 }
 return {peak,run,fast,lines}
}
`
const js=es.buildSync({stdin:{contents:fs.readFileSync('src/scene.js','utf8')+harness,resolveDir:process.cwd()+'/src'},bundle:true,write:false,loader:{'.jpg':'dataurl'}}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage()
 await page.setContent(fs.readFileSync('src/template.html','utf8'))
 await page.addScriptTag({content:js})
 const result=await page.evaluate(()=>window.measure());console.log(result);const [wide,clean,miss,bypass]=result.lines
 require("node:assert")(result.peak<=1.001&&clean>wide&&wide>miss&&wide>bypass)
 }finally{await b.close()}
})()
