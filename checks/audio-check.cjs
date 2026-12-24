const fs=require('node:fs')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined)})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:fs.readFileSync('src/coast.mjs','utf8').replace('export function coast','window.coast=function coast')})
  const levels=await page.evaluate(async()=>{
   async function render(speed,event,mute,off=[]){
    let ctx
    window.AudioContext=function(){
     ctx=new OfflineAudioContext(1,48000,48000)
     ctx.resume=()=>Promise.resolve()
     return ctx
    }
    const button=document.createElement('button')
    const sound=window.coast(button)
    for(const key of off)sound.setLevel(key,0)
    sound.start();sound.update(speed)
    if(event==='finish')sound.finish()
    else if(event)sound.impact(event)
    if(mute)sound.toggle()
    const samples=(await ctx.startRendering()).getChannelData(0)
    let peak=0,total=0
    for(let i=0;i<samples.length;i++){
     peak=Math.max(peak,Math.abs(samples[i]))
     if(i>24000)total+=samples[i]**2
    }
    return {peak,rms:Math.sqrt(total/24000)}
   }
   for(const [speed,event,off] of [[0,null,['ambience']],[6,'rider',['effects','ambience']],[0,'finish',['music','ambience']]]){
    const silent=await render(speed,event,false,off)
    if(silent.peak>.00001)throw Error('Mixer leaked '+off)
   }
   return {sea:await render(0),roll:await render(7),rider:await render(0,'rider'),flick:await render(0,'flick'),bank:await render(0,'bank'),finish:await render(0,'finish'),mute:await render(7,'',true)}
  })
  console.log(levels)
  if(!(levels.roll.rms>levels.sea.rms&&levels.sea.rms>.0001&&levels.mute.rms<.00001))throw Error('sound levels')
  for(const [name,v] of Object.entries(levels))if(!(v.peak<1&&v.peak>0))throw Error(name)
 }finally{await browser.close()}
})()
