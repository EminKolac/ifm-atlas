// Fit just the top ring. Do not alter station poses, levels or plan dimensions.
import {readFile,writeFile} from 'node:fs/promises'
import {PerspectiveCamera,Vector3} from 'three'
import {alignPhoto} from '../photo-camera.js'
import {relativeRoof} from '../model/banks/vakif.js'
import assert from 'node:assert/strict'

const json=async path=>JSON.parse(await readFile(path+'.json'))
const views={...await json('public/vakif-views'),...await json('public/vakif26')}
const marks=await json('model/vakif-short')
const {transform}=await json('public/plan')
const [a,b,c,d]=transform,u=865+628/4,v=575+255/4
const x=a*u-b*v+c,z=b*u+a*v+d
const roof=relativeRoof(6,transform)
const tower=(await json('public/towers')).find(t=>t.osm===922036226)
const cameras=Object.entries(marks).map(([key,points])=>{
 const camera=new PerspectiveCamera()
 alignPhoto(camera,views[key])
 return {camera,points,size:views[key].size}
})

function loss(angle){
 const cos=Math.cos(angle),sin=Math.sin(angle)
 let sum=0
 for(const {camera,points,size:[w,h]} of cameras){
  for(const [i,px,py] of points){
   const [dx,dz]=roof[i]
   const p=new Vector3(x+dx*cos-dz*sin,tower.h,z+dx*sin+dz*cos).project(camera)
   sum+=((1+p.x)*w/2-px)**2+((1-p.y)*h/2-py)**2
  }
 }
 return sum
}
// Select the sector containing the original correspondence (16 corners).
let lo=-Math.PI/16,hi=Math.PI/16
for(let step=0;step<60;step++){
 const left=(2*lo+hi)/3,right=(lo+2*hi)/3
 if(loss(left)<loss(right))hi=right
 else lo=left
}
const radians=Number(((lo+hi)/2).toFixed(8))
assert(Math.abs(radians)<Math.PI/16&&loss(radians)<loss(0))
console.log('VakıfBank II',radians*180/Math.PI,'degrees, SSE',loss(0),loss(radians))
await writeFile('model/vakif-short-fit.json',JSON.stringify({radians})+'\n')
