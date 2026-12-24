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
