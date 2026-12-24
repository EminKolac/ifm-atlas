// Read the actual roof cap after Meshopt. Compare the same five points in
// three photos, pairing by plan location, never by distance in the image.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PerspectiveCamera,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {alignPhoto} from '../photo-camera.js'

const json=async name=>JSON.parse(await readFile('public/'+name+'.json'))
const views={...await json('vakif-views'),...await json('vakif26')}
const data=await readFile(process.argv[2]??'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
 data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
const {position:p,_kind:k,_tower:id}=scene.children[0].geometry.attributes
const cap=[]
for(let i=0;i<p.count;i++){
 if(id.getX(i)===6&&k.getX(i)===6&&Math.abs(p.getY(i)-221.3)<.01)
  cap.push(new Vector3().fromBufferAttribute(p,i))
}
assert.equal(cap.length,16)
const camera=new PerspectiveCamera()
for(const key of ['dogu','vakif','vakif26']){
 const view=views[key],{size:[w,h]}=view
 alignPhoto(camera,view)
 const nearest=view.xyz.slice(0,5).map(xyz=>{
  const q=new Vector3(...xyz)
  return cap.reduce((a,b)=>a.distanceTo(q)<b.distanceTo(q)?a:b)
 })
 assert.equal(new Set(nearest).size,5)
 const errors=nearest.map((v,i)=>{
  const {x,y}=v.clone().project(camera)
  return Math.hypot((1+x)*w/2-view.marks[i][0],(1-y)*h/2-view.marks[i][1])
 })
 const rms=Math.sqrt(errors.reduce((s,e)=>s+e*e,0)/errors.length)
 console.log('Crown',key,errors.map(e=>e.toFixed(2)),'RMS',rms.toFixed(2))
 if(!process.argv[2]){
  assert(rms<{dogu:2.7,vakif:5.2,vakif26:3.8}[key],key)
  assert(Math.max(...errors)<8,key)
 }
}

// B has only four visible points in the 2026 frame. Pair by plan index
// before projection and check that no edge length changed in packing.
const {relativeRoof}=await import('../model/banks/vakif.js')
const marks=JSON.parse(await readFile('model/vakif-short.json'))
const B=[]
for(let i=0;i<p.count;i++){
 if(id.getX(i)===7&&k.getX(i)===6&&Math.abs(p.getY(i)-151.6)<.01)
  B.push(new Vector3().fromBufferAttribute(p,i))
}
assert.equal(B.length,16)
const center=B.reduce((s,v)=>s.add(v),new Vector3()).divideScalar(B.length)
const {transform}=await json('plan')
const [a,b,c,d]=transform,u=865+628/4,v=575+255/4
assert(center.distanceTo(new Vector3(a*u-b*v+c,151.6,b*u+a*v+d))<.001)
const plan=relativeRoof(6,transform).map(([x,z])=>new Vector3(x,0,z).add(center))
const ring=plan.map(q=>B.reduce((s,t)=>s.distanceTo(q)<t.distanceTo(q)?s:t))
assert.equal(new Set(ring).size,16)
for(let i=0;i<16;i++)for(let j=0;j<i;j++){
 assert(Math.abs(plan[i].distanceTo(plan[j])-ring[i].distanceTo(ring[j]))<.001)
}
for(const [key,n,limit] of [['dogu',5,2],['vakif',5,3.7],['vakif26',4,6.4]]){
 const view=views[key],{size:[w,h]}=view
 alignPhoto(camera,view)
 assert.equal(new Set(marks[key].map(m=>m[0])).size,n)
 assert.equal(marks[key].length,n)
 const errors=marks[key].map(([i,px,py])=>{
  const {x,y}=ring[i].clone().project(camera)
  return Math.hypot((1+x)*w/2-px,(1-y)*h/2-py)
 })
 const rms=Math.sqrt(errors.reduce((s,e)=>s+e*e,0)/n)
 console.log('Crown II',key,errors.map(e=>e.toFixed(2)),'RMS',rms.toFixed(2))
 if(!process.argv[2])assert(rms<limit,key)
}

// Check the visible contour at separate image columns. These observations
// were not used by vakif-short.mjs. They come from the same photographs.
const edges=JSON.parse(await readFile('model/vakif-edge.json'))
let count=0,sumSquares=0
for(const [name,samples] of Object.entries(edges)){
 const view=views[name],{size:[w,h]}=view
 alignPhoto(camera,view)
 const contour=ring.slice(2,9).reverse().map(point=>{
  const {x,y}=point.clone().project(camera)
  return [(1+x)*w/2,(1-y)*h/2]
 })
 assert(contour.every(([x],i)=>!i||x>contour[i-1][0]))
 let sum=0
 for(const [x,y] of samples){
  const j=contour.findIndex(([u])=>u>=x)
  assert(j>0)
  const [a,b]=contour[j-1],[c,d]=contour[j]
  sum+=(b+(x-a)*(d-b)/(c-a)-y)**2
 }
 console.log('Roofline II',name,samples.length,Math.sqrt(sum/samples.length).toFixed(2))
 sumSquares+=sum
 count+=samples.length
}
assert.equal(count,41)
const edgeRMS=Math.sqrt(sumSquares/count)
console.log('Roofline II total',edgeRMS.toFixed(3))
if(!process.argv[2])assert(edgeRMS<3.17)
