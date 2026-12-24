import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const url=process.env.SITE||'http://127.0.0.1:4183/?model=1'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height] of [[1000,640],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<500})
  const failures=[]
  p.on('pageerror',e=>failures.push(e.message))
  p.on('response',res=>{if(res.status()>=400)failures.push(res.url())})
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
  await p.waitForSelector('.pin:visible')
  const ready=await p.evaluate(()=>performance.now())
  await p.waitForLoadState('networkidle')
  await p.screenshot({path:'/tmp/ifm-bench-'+width+'.jpg'})
  const resources=await p.evaluate(()=>['navigation','resource'].flatMap(t=>performance.getEntriesByType(t)).map(e=>[e.name.split('/').at(-1),e.transferSize]))
  const bytes=resources.reduce((n,r)=>n+r[1],0)
  if(await p.isVisible('#walk')){
   await p.click('#walk')
   await p.waitForFunction(()=>document.querySelector('#walkCoords').textContent.includes('°'))
   const start=await p.textContent('#walkCoords')
   await p.keyboard.down('w')
   const dt=await p.evaluate(()=>new Promise(resolve=>{
    const a=[],begin=performance.now()
    let t=begin
    function tick(now){
     if(now>t)a.push(now-t)
     t=now
     if(now-begin<3000)requestAnimationFrame(tick)
     else resolve(a.sort((a,b)=>a-b))
    }
    requestAnimationFrame(tick)
   }))
   await p.keyboard.up('w')
   assert.notEqual(await p.textContent('#walkCoords'),start)
   console.log({width,bytes,ready:Math.round(ready),intervalMedian:dt[Math.floor(dt.length/2)].toFixed(1),intervalP95:dt[Math.floor(dt.length*.95)].toFixed(1),samples:dt.length})
   await p.keyboard.press('Escape')
  }else console.log({width,bytes,ready:Math.round(ready)})
  assert.deepEqual(failures,[])
  await p.close()
 }
}finally{await browser.close()}
