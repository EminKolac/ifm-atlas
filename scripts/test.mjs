import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import path from 'node:path'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[1280,800],[390,844]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:width>720?'no-preference':'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.location().url,m.text().slice(0,500))}})
 if(!process.env.SITE)await p.route('https://local.test/**',route=>{
  const file=new URL(route.request().url()).pathname.slice(1)||'index.html'
  return file==='favicon.ico'?route.fulfill({status:204}):route.fulfill({path:path.join('dist',file)})
 })
 await p.goto(process.env.SITE||'https://local.test/')
 await p.waitForSelector('.pin:visible',{timeout:15000})
 await p.waitForTimeout(700)
 const shot=async name=>p.screenshot({path:'/tmp/ifm-'+width+name+'.jpg',quality:88})
 await p.click('#photos')
 await p.locator('#scenePhoto img').evaluate(i=>i.decode())
 await shot('')
 await p.click('#picture')
 for(const key of ['west','k3','construction','east','vakif26']){
  await p.selectOption('#photolist',key)
  await p.locator('#original').evaluate(i=>i.decode())
 }
 await p.keyboard.press('Escape')
 await p.click('#model')
 await p.waitForTimeout(350)
 await shot('model')
 await p.click('#walk')
 await p.waitForFunction(()=>document.querySelector('#walkCoords').textContent.includes('°'))
 const start=await p.textContent('#walkCoords')
 await shot('walk')
 if(width>720)await p.keyboard.down('w')
 else{
  const box=await p.locator('[data-step=KeyW]').boundingBox()
  await p.mouse.move(box.x+18,box.y+18);await p.mouse.down()
 }
 await p.waitForFunction(before=>document.querySelector('#walkCoords').textContent!==before,start,{timeout:6000})
 if(width>720)await p.keyboard.up('w')
 else await p.mouse.up()
 await p.selectOption('#walkPlace',{index:1})
 await p.click('#endWalk')
 assert(!await p.isVisible('#street'))
 await p.click('#plan')
 await p.waitForTimeout(1200)
 await p.mouse.click(width/2,height/2)
 assert.match(await p.textContent('#readout'),/DSM/)
 await shot('plan')
 await p.click('#plan')
 await p.click('#compare')
 for(let angle of ['west','north','south','ziraat','vakif','east','vakif26']){
  await p.selectOption('#angle',angle)
  await p.locator('#reference').evaluate(i=>i.decode())
  await p.waitForTimeout(250)
  await shot(angle)
  if(width>720){
   await p.locator('#slider').press('Home')
   await p.locator('#match').screenshot({path:'/tmp/atlas2/'+angle+'.jpg'})
   await p.locator('#slider').press('End')
   await p.locator('#slider').press('Home')
   await p.locator('#slider').evaluate(i=>{i.value=50;i.dispatchEvent(new Event('input'))})
  }
 }
 await p.click('#leave')
 await p.click('#evidence');await shot('data');await p.click('#evidence')
 await p.click('#next');await p.waitForTimeout(1150);await shot('tower')
 assert.equal(await p.textContent('h1'),'TCMB Kulesi')
 await p.click('#photos')
 const names=new Set()
 for(let i=0;i<10;i++){
  if(i)await p.click('#next')
  await p.locator('#scenePhoto img').evaluate(i=>i.decode())
  names.add(await p.textContent('h1'))
  await p.click('#recordButton')
  assert.equal(await p.textContent('#recordTitle'),await p.textContent('h1'))
  assert.equal(await p.locator('#recordLinks a').count(),i===3||i===4?6:i===1||i===2?5:3)
  await p.keyboard.press('Escape')
  if(i>=7){
   assert(await p.isHidden('#heightSource'))
   assert.match(await p.textContent('#recordHeight'),/Fotoğraftan/)
   await p.click('#model')
   await p.waitForTimeout(300)
   await shot('office'+i)
   await p.click('#photos')
  }else assert.match(await p.getAttribute('#heightSource','href'),/skyscrapercenter/)
  if(!i)await shot('portrait')
 }
 assert.equal(names.size,10)
 await p.click('#next')
 await p.waitForTimeout(1200)
 assert.equal(await p.textContent('h1'),'İFM Camii')
 assert.equal(await p.getAttribute('#model','aria-pressed'),'true')
 assert(await p.isHidden('#compare'))
 await shot('mosque')
 await p.click('#recordButton')
 assert.equal(await p.locator('#recordLinks a').count(),4)
 assert.match(await p.textContent('#recordHeight'),/24 m/)
 await p.keyboard.press('Escape')
 await p.click('#model')
 for(const [i,title] of ['Batı avlusu · Köşe yapı','Kuzey ucu · Ofis kulesi','İç avlu · Ofis kulesi','Kuzey meydanı · Çapraz kule'].entries()){
  await p.click('#next')
  await p.waitForTimeout(width>720?1100:250)
  assert.equal(await p.textContent('h1'),title)
  await shot('north'+i)
  await p.click('#recordButton')
  assert.equal(await p.locator('#recordLinks a').count(),i?4:3)
  assert.match(await p.textContent('#recordCheck'),/blok harfi/)
  await p.keyboard.press('Escape')
  await p.click('#photos')
  await p.locator('#scenePhoto img').evaluate(i=>i.decode())
  assert.match(await p.getAttribute('#scenePhoto img','src'),i?/north.jpg/:/west.jpg/)
  await p.click('#model')
 }
 await p.click('#home');await p.waitForTimeout(1050);await p.click('[data-l=night]');await p.waitForTimeout(300);await shot('night')
 await p.click('#labels');await p.waitForTimeout(150);assert.equal(await p.locator('.pin:visible').count(),0)
 await p.click('#info');assert(await p.isVisible('#about'));await p.keyboard.press('Escape')
 const direct=new URL(process.env.SITE||'https://local.test/')
 direct.searchParams.set('way','1312251998')
 await p.goto(direct.href)
 await p.waitForSelector('#loading',{state:'hidden'})
 assert.equal(await p.textContent('h1'),'Kuzey meydanı · Çapraz kule')
 if(width>720){
  for(const w of [768,1024,1141,1280,1391,1440]){
   await p.setViewportSize({width:w,height:800})
   await p.locator('#home').click({trial:true,timeout:3000})
   await p.locator('#picture').click({trial:true,timeout:3000})
  }
 }
 assert.deepEqual(errors,[]);console.log(width,'OK')
 await p.close()
}
}finally{await browser.close()}
