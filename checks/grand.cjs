module.exports=async function grand(page){
 page.setDefaultTimeout(20000)
 await page.emulateMedia({reducedMotion:'reduce'})
 for(const [id,d] of [[1,0],[1,12],[1,38],[1,55],[2,0],[3,12],[3,71],[4,71],[4,30],[2,16],[2,39],[2,60]]){
  await page.evaluate(v=>window.atStage(v),[id,d])
  await page.waitForTimeout(400)
  await page.screenshot({path:'captures/view'+id+'-'+d+'.png'})
 }
 await page.click('#reset');await page.click('#leave')
 await page.click('#tour');await page.click('[data-length="5"]');await page.click('[data-route="1"]')
 await page.screenshot({path:'captures/tour.png'})
 await page.click('#continue');await page.click('#start')
 for(let i=0;i<5;i++){
  if(await page.locator('#skip').isVisible())await page.click('#skip')
  console.log(await page.evaluate(()=>window.raceStage(2)))
  await page.waitForTimeout(320)
  await page.screenshot({path:'captures/round'+i+'.png'})
  await page.click('#continueStage')
 }
 await page.waitForTimeout(600)
 await page.screenshot({path:'captures/champ.png'})
 console.log(await page.locator('#panel').innerText())
 await page.click('#again');await page.locator('#ring').waitFor()
 await page.click('#reset');await page.click('#leave')
 await page.click('[data-length="4"]');await page.click('[data-route="2"]')
 await page.click('#continue');await page.selectOption('#count','1');await page.click('#start')
 let strokes=0
 for(const name of ['La Plage','Le Port','Le Fort','Trez-Hir']){
  if(await page.locator('#skip').isVisible())await page.click('#skip')
  const result=await page.evaluate(()=>window.raceStage(1))
  console.log(name,result)
  strokes+=result.round
  require('node:assert').equal(await page.locator('#panel h2').innerText(),name)
  await page.click('#continueStage')
 }
 const podium=await page.locator('#panel').innerText()
 console.log(podium)
 require('node:assert')(podium.includes(strokes+' strokes'))
}
