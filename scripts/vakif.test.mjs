// Run against the packed asset, not the source mesh. Keep all eight visible
// short-tower observations, including the previously held-out east frame.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const views=[
 ['no','cameras',84,5,68.6,74.9],
 ['yes','east',27,3,24.5,28.3]
]
for(const [east,file,total,count,median,max] of views){
 const data=JSON.parse(execFileSync(process.execPath,[
  'scripts/outlines.mjs','public/atlas.glb','public/'+file+'.json','--json'
 ],{env:{...process.env,EAST:east,COMPARE_REFERENCE:'no',ATLAS_FACES:''}}))
 assert.equal(data.length,total)
 assert(data.every(o=>Number.isFinite(o.projected)))
 const errors=data.filter(o=>o.tower===6).map(o=>o.error).sort((a,b)=>a-b)
 assert.equal(errors.length,count)
 assert(errors[count>>1]<median && errors.at(-1)<max, file+' '+errors)
 console.log('VakıfBank II',file,errors.map(x=>x.toFixed(1)))
}
