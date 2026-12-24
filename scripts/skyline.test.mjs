import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {loadMap} from '../terrain.js'
import {Raycaster,Vector3,DoubleSide} from 'three'
const map=await loadMap(async(name,T)=>{
 const data=await readFile('public/'+name)
 return T?new T(data.buffer.slice(data.byteOffset,data.byteOffset+data.length)):JSON.parse(data)
})
const bytes=await readFile(process.argv[2]??'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const mesh=scene.children[0]
mesh.material.side=DoubleSide
const {position:p,_source:s,_kind:k}=mesh.geometry.attributes
const heights=new Map([[399341138,180],[462300705,181],[621785107,11],[630135020,15],
 [1031052660,15],[1147869237,150],[1147869238,125],[1147869239,100]])
const points=[]
for(let i=0;i<p.count;i++)if(k.getX(i)>=66&&k.getX(i)<=71){
 assert.equal(s.getX(i),1)
 points.push(new Vector3().fromBufferAttribute(p,i))
}
console.log('Supplementary skyline vertices',points.length)
if(!points.length&&process.argv[2])process.exit(0)
assert.equal(map.blocks.length,2420)
assert.equal(map.blocks.filter(b=>b[1]>0).length,53)
assert.equal(map.context.length,9759)
for(const [way,height] of heights){
 const matches=map.blocks.filter(row=>row[0]===way)
 assert.equal(matches.length,1)
 const [,h,ring]=matches[0]
 assert.equal(h,height)
 const base=ring.reduce((sum,v)=>sum+map.elevation(...v),0)/ring.length
 const nearby=points.filter(v=>ring.some(([x,z])=>Math.hypot(v.x-x,v.z-z)<.001))
 const top=Math.max(...nearby.map(v=>v.y))
 assert(Math.abs(top-base-height)<.001,way+' roof')
 if(way===462300705){
  // Rays pass through both voids and hit the intermediate and top links.
  const ray=new Raycaster(),[x,z]=ring[0],dx=ring[5][0]-x,dz=ring[5][1]-z
  for(const [fraction,solid] of [[.16,false],[.33,true],[.43,false],[.78,true]]){
   ray.set(new Vector3(x+dx/2,base+height*fraction,z+dz/2+50),new Vector3(0,0,-1))
   ray.far=60
   const hit=ray.intersectObject(mesh,false).some(a=>[67,68].includes(k.getX(a.face.a)))
   assert.equal(hit,solid,'Gold '+fraction)
  }
 }
}
