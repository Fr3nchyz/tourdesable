// Compares fixed shots, terrain and menus on the released circuits with a saved
// baseline. Run with --write only after an intended change to how a circuit plays.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild'),{chromium}=require('playwright')
const file=path.join(__dirname,'baseline.json')
const harness=`
const sum=list=>{let h=2166136261;for(const v of list)h=Math.imul(h^Math.round(v*1000),16777619);return h>>>0}
window.baseline=id=>{
 countPlayers=1;length=1;first=id
 choose();const menu=panel.querySelector('[data-route="'+id+'"]').textContent
 lobby();const setup=panel.innerText.replace(/\\s+/g,' ')
 newEvent(false)
 const ground=[],names=[]
 for(let d=-2;d<=84;d+=.5)for(let u=-6;u<=6;u+=.5)ground.push(height(center(d)+u,d))
 for(let d=0;d<=80;d+=2)names.push(section(d))
 const paint=sum(tint.array.filter((_,i)=>i%7===0))
 const shots=[]
 let n=0
 for(const d of [0,6,11.4,15,20,28,34.5,42,52,57,66,74])for(const lane of [-.45,0,.45])for(const pace of [3.5,6.5,9]){
  x=lastX=center(d)+lane*width(d);s=lastS=d
  const angle=[-.3,0,.12,.3][n++%4]
  vx=pace*Math.sin(angle);vs=pace*Math.cos(angle)
  flight=exitMark=placing=null;crossed=false;stillTime=runTime=0;grooves.launch();rolling=true
  let air=0
  for(let i=0;i<2600&&rolling;i++){physics(1/150);if(flight)air++}
  if(rolling)throw Error('unresolved shot')
  shots.push([+x.toFixed(3),+s.toFixed(3),panel.hidden?0:1,air])
  placing=null;panel.hidden=true;blocked=false
 }
 return {menu,setup,names:names.join('|'),ground:sum(ground),paint,shots}
}`
const js=es.buildSync({stdin:{contents:fs.readFileSync('src/scene.js','utf8')+harness,resolveDir:process.cwd()+'/src'},bundle:true,write:false,loader:{'.jpg':'dataurl'}}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--enable-unsafe-swiftshader']})
 try{
  const run=async id=>{
   const page=await b.newPage();page.on('pageerror',e=>{throw e})
   await page.goto('file://'+process.cwd()+'/src/template.html');await page.addScriptTag({content:js})
   return page.evaluate(id=>window.baseline(id),id)
  }
  const now=[];for(const ids of [[0,1,2],[3,4,5]])now.push(...await Promise.all(ids.map(run)))
  if(process.argv.includes('--write')){fs.writeFileSync(file,'[\n'+now.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n');console.log('wrote',now.map(c=>c.shots.length));return}
  const saved=JSON.parse(fs.readFileSync(file));let bad=0
  saved.forEach((was,id)=>{for(const key of Object.keys(was)){
   if(key==='shots')was.shots.forEach((shot,i)=>{if(shot.some((v,k)=>Math.abs(v-now[id].shots[i][k])>.002)){bad++;if(bad<9)console.log('circuit',id,'shot',i,shot,now[id].shots[i])}})
   else if(was[key]!==now[id][key]){bad++;console.log('circuit',id,key,was[key],now[id][key])}
  }})
  if(bad)throw Error(bad+' differences from the baseline')
  console.log('unchanged: '+saved.length+' circuits, '+saved.reduce((n,c)=>n+c.shots.length,0)+' shots')
 }finally{await b.close()}
})()
