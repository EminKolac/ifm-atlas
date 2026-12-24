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
 await shot('')
 await p.click('#next');await p.waitForTimeout(1150);await shot('tower')
 assert.equal(await p.textContent('h1'),'TCMB Kulesi')
 await p.click('#home');await p.waitForTimeout(1050);await p.click('[data-l=night]');await p.waitForTimeout(300);await shot('night')
 await p.click('#labels');await p.waitForTimeout(150);assert.equal(await p.locator('.pin:visible').count(),0)
 await p.click('#info');assert(await p.isVisible('dialog'));await p.keyboard.press('Escape')
 assert.deepEqual(errors,[]);console.log(width,'OK')
 await p.close()
}
}finally{await browser.close()}
