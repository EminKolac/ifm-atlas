import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Vector3} from 'three'
import {alignPhoto} from '../photo-camera.js'
import {braceRows,fraction,joints} from '../model/banks/vakif.js'

const views=JSON.parse(readFileSync('public/vakif-views.json'))
const cam=new PerspectiveCamera(38,1,1,9000)
for(const key of ['dogu','vakif','dogu']){
 const view=views[key],{size:[w,h],marks,errors,xyz}=view
 alignPhoto(cam,view)
 assert.equal(xyz.length,8)
 for(const [i,point] of xyz.entries()){
  const ndc=new Vector3(...point).project(cam)
  const dx=(1+ndc.x)*w/2-marks[i][0],dy=(1-ndc.y)*h/2-marks[i][1]
  assert(Math.abs(Math.hypot(dx,dy)-errors[i])<.006)
 }
}
const rows=[...braceRows[1],...joints[1]].sort((a,b)=>b-a)
const levels=rows.map(y=>fraction(6,y,views.vakif))
assert.equal(levels[0],0)
assert.equal(levels.at(-1),1)
assert(levels.slice(1).every((v,i)=>v>levels[i]))
const data=JSON.parse(execFileSync(process.execPath,[
 'scripts/outlines.mjs','public/atlas.glb','public/vakif-views.json','--vakif-views','--json'
],{env:{...process.env,COMPARE_REFERENCE:'no',ATLAS_FACES:''}}))
assert.equal(data.length,33)
assert(data.every(o=>Number.isFinite(o.projected)))
for(const [key,tower,n,limit,peak] of [
 ['dogu',5,10,8,20],['dogu',6,6,6,10],
 ['vakif',0,6,13,27],['vakif',5,8,9,22],['vakif',6,3,7,8]
]){
 const d=data.filter(o=>o.key===key&&o.tower===tower).map(o=>o.error).sort((a,b)=>a-b)
 assert.equal(d.length,n)
 const median=(d[(n-1)>>1]+d[n>>1])/2
 assert(median<limit&&d.at(-1)<peak,key+' '+tower+' '+d)
 console.log(key,tower,n,median.toFixed(1),d.at(-1).toFixed(1))
}
