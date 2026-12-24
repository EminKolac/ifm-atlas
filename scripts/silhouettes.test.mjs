// Run against the packed asset, not the source mesh. Keep all eight visible
// short-tower observations, including the previously held-out east frame.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const views=[
 ['no','cameras',84,5,55.5,61.7],
 ['yes','east',27,3,17,20.8]
]
for(const [east,file,total,count,median,max] of views){
 const data=JSON.parse(execFileSync(process.execPath,[
  'scripts/outlines.mjs','public/atlas.glb','public/'+file+'.json','--json'
 ],{env:{...process.env,EAST:east,COMPARE_REFERENCE:'no',ATLAS_FACES:''}}))
 assert.equal(data.length,total)
 assert(data.every(o=>Number.isFinite(o.projected)))
 for(const [id,n,limit,peak] of east==="yes"?[[1,4,33,42],[2,2,34,34]]:[[1,18,7.3,21],[2,7,2.1,9.6]]){
  const d=data.filter(o=>o.tower===id).map(o=>o.error).sort((a,b)=>a-b)
  assert.equal(d.length,n)
  assert((d[(n-1)>>1]+d[n>>1])/2<limit && d.at(-1)<peak, file+" Ziraat "+id+" "+d)
 }
 const bank=data.filter(o=>o.tower===0).map(o=>o.error).sort((a,b)=>a-b)
 assert.equal(bank.length,east==="yes"?7:24)
 const mid=(bank[(bank.length-1)>>1]+bank[bank.length>>1])/2
 assert(mid<(east==="yes"?3.5:5.5) && bank.at(-1)<(east==="yes"?77:54))
 console.log("TCMB",file,mid.toFixed(1),bank.at(-1).toFixed(1))
 const errors=data.filter(o=>o.tower===6).map(o=>o.error).sort((a,b)=>a-b)
 assert.equal(errors.length,count)
 assert(errors[count>>1]<median && errors.at(-1)<max, file+' '+errors)
 console.log('VakıfBank II',file,errors.map(x=>x.toFixed(1)))
}
// Check the 2026 portrait separately. Its frame is 720px, not 960px.
const portrait=JSON.parse(execFileSync(process.execPath,[
 'scripts/outlines.mjs','public/atlas.glb','public/vakif26.json','--vakif26','--json'
],{env:{...process.env,COMPARE_REFERENCE:'no',ATLAS_FACES:''}}))
assert.equal(portrait.length,11)
assert(portrait.every(o=>o.tower===5&&o.key==='vakif26'&&Number.isFinite(o.projected)))
const diffs=portrait.map(o=>o.error).sort((a,b)=>a-b)
assert(diffs[5]<4.5&&diffs.at(-1)<17)
console.log('VakıfBank I 2026',diffs[5].toFixed(1),diffs.at(-1).toFixed(1))
