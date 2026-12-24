import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {alignPhoto} from '../photo-camera.js'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const bytes=await readFile(process.argv[2]??'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const {_kind:k,position:p,_tower:id}=scene.children[0].geometry.attributes
const frames=JSON.parse(await readFile('public/full-frame.json'))
const camera=new PerspectiveCamera()
for(const tower of [6,7]){
 const rings=new Map()
 let podium=-Infinity,bottom=Infinity
 for(let i=0;i<p.count;i++){
  if(id.getX(i)!==tower)continue
  if(k.getX(i)===49)podium=Math.max(podium,p.getY(i))
  if(k.getX(i)!==3)continue
  bottom=Math.min(bottom,p.getY(i))
  if(p.getY(i)<35)continue
  const v=new Vector3().fromBufferAttribute(p,i)
  const height=v.y.toFixed(2)
  if(!rings.has(height))rings.set(height,[])
  rings.get(height).push(v)
 }
 assert.equal(bottom,podium)
 // At a junction both diagonals touch the same 16 tips.
 // Exclude profile breaks. The old 53% ring is only 23 cm from a junction.
 const roof=Math.max(...rings.keys())
 const breaks=tower===6?[.26,.53,.75]:[.25,.52,.75]
 const tips=[...rings.values()].filter(r=>r.length===128&&breaks.every(t=>Math.abs(r[0].y-roof*t)>.01)&&
  new Set(r.map(v=>v.x.toFixed(2)+','+v.z.toFixed(2))).size===48)
  .map(r=>r.reduce((a,b)=>a.z>b.z?a:b)).sort((a,b)=>b.y-a.y)
 assert.equal(tips.length,tower===6?3:1)
 // Native image rows at the central fold. Only vakif was used for fitting.
 const observations=tower===6?{dogu:[436,625,820],vakif26:[364,686,1031],vakif:[334,595,873]}:{vakif:[900]}
 const limits={dogu:6,vakif26:24,vakif:tower===6?11:16}
 for(const [key,rows] of Object.entries(observations)){
  const view=frames[key]
  alignPhoto(camera,view)
  const projected=tips.map(v=>(1-v.clone().project(camera).y)*view.size[1]/2)
  const errors=projected.map((v,i)=>Math.abs(v-rows[i]))
  console.log(tower,key,errors.map(v=>v.toFixed(1)),errors.reduce((a,b)=>a+b)/rows.length)
  if(!process.argv[2])assert(Math.max(...errors)<limits[key])
 }
}
