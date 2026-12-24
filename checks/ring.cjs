// The ring must stay on the marble while a phone browser settles its page size.
const fs=require('node:fs'),es=require('esbuild'),{chromium}=require('playwright')
const harness=`
// Where the marble is drawn, from the canvas as laid out on the page.
window.offset=()=>{
 const box=canvas.getBoundingClientRect(),p=marble.position.clone().project(cam),r=ring.getBoundingClientRect()
 return Math.hypot(r.x+r.width/2-box.x-(1+p.x)*box.width/2,r.y+r.height/2-box.y-(1-p.y)*box.height/2)
}
window.worst=ms=>new Promise(done=>{
 const end=performance.now()+ms;let most=0,frames=0
 const look=()=>{if(!ring.hidden){most=Math.max(most,window.offset());frames++}performance.now()<end?requestAnimationFrame(look):done({most:+most.toFixed(1),frames})}
 requestAnimationFrame(look)
})`
const js=es.buildSync({stdin:{contents:fs.readFileSync('src/scene.js','utf8')+harness,resolveDir:process.cwd()+'/src'},bundle:true,write:false,loader:{'.jpg':'dataurl'}}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--enable-unsafe-swiftshader']})
 try{
  const context=await b.newContext({viewport:{width:390,height:664},isMobile:true,hasTouch:true})
  const open=async()=>{
   const page=await context.newPage();page.on('pageerror',e=>{throw e})
   await page.goto('file://'+process.cwd()+'/src/template.html');await page.addScriptTag({content:js})
   await page.click('[data-route="6"]');await page.click('#continue');return page
  }
  const go=async page=>{await page.click('#start');if(await page.isVisible('#skip'))await page.click('#skip');await page.locator('#ring').waitFor();return page.evaluate(()=>window.worst(900))}
  const cases={
   'steady page':async()=>go(await open()),
   // The toolbar collapses, and the page reports its new size without a resize event.
   'late page size':async()=>{const page=await open();await page.evaluate(()=>{Object.defineProperty(window,'innerHeight',{value:764,configurable:true})});return go(page)},
   // Focusing a small text field zooms the page on an iPhone.
   'zoomed page':async()=>{const page=await open();await page.evaluate(()=>{Object.defineProperty(window,'innerWidth',{value:334,configurable:true});Object.defineProperty(window,'innerHeight',{value:569,configurable:true})});return go(page)},
   'page grows unannounced':async()=>{const page=await open();await page.evaluate(()=>{window.addEventListener('resize',e=>e.stopImmediatePropagation(),true)});await page.setViewportSize({width:390,height:764});return go(page)},
   'rotated phone':async()=>{const page=await open();await go(page);await page.setViewportSize({width:664,height:390});await page.waitForTimeout(300);return page.evaluate(()=>window.worst(600))}
  }
  const seen=await Promise.all(Object.entries(cases).map(async([name,run])=>[name,await run()]))
  for(const [name,r] of seen)console.log(name,r)
  if(seen.some(([,r])=>!r.frames||r.most>1.5))throw Error('ring is off the marble')
 }finally{await b.close()}
})()
