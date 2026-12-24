// Inspect packed vertical edges. No imports from the procedural generators.
// Works with a previous GLB as an argument for before/after comparison.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const bytes=await readFile(process.argv[2]||'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const geo=scene.children[0].geometry
import {PerspectiveCamera,Vector3} from 'three'
import {alignPhoto} from '../photo-camera.js'
const {position:p,_tower:t,_kind:k}=geo.attributes
const json=async name=>JSON.parse(await readFile('public/'+name+'.json'))
const {north}=await json('cameras'),{east}=await json('east')
const camera=new PerspectiveCamera()
const {south,ziraat}=await json('cameras')
const features=JSON.parse(await readFile('public/halk-podiums.geojson')).features
const source=geo.attributes._source
const roofs=new Map()
for(let i=0;i<p.count;i++)if(k.getX(i)===63){
 assert.equal(source.getX(i),3)
 const key=p.getY(i)
 if(!roofs.has(key))roofs.set(key,[])
 roofs.get(key).push(i)
}
console.log('Halkbank podium roofs',roofs.size)
if(!process.argv[2]||roofs.size){
 assert.equal(roofs.size,3)
 for(const material of [62,64,65]){
  const vertices=[]
  for(let i=0;i<p.count;i++)if(k.getX(i)===material)vertices.push(i)
  assert.equal(vertices.length,4)
  assert(vertices.every(i=>source.getX(i)===3&&t.getX(i)===(material===62?5:4)))
 }
 assert.equal(features.length,3)
 const ordered=[...roofs.keys()].sort((a,b)=>a-b)
 function project(i,view){
  alignPhoto(camera,view)
  const q=new Vector3().fromBufferAttribute(p,i).project(camera)
  return [(1+q.x)*view.size[0]/2,(1-q.y)*view.size[1]/2]
 }
 // Calibrate at one outer corner, compare at the other end of the
 // exposed run. Record horizontal discrepancies, including those at anchor.
 for(const [j,view,anchor,x,y,opposite,X,Y] of [
  [0,ziraat,1,778,986,0,803,991],
  [1,south,1,449,827,0,357,846],
  [2,north,2,49,752,3,128,757]
 ]){
  const feature=features[j],path=feature.geometry.coordinates[0]
  const h=ordered[j],vertices=roofs.get(h)
  assert.equal(feature.properties.roofApproxM,+h.toFixed(1))
  assert.equal(vertices.length,path.length-1)
  for(const i of vertices){
   assert.equal(t.getX(i),j===2?5:4)
   assert(path.some(([lon,lat])=>Math.hypot((lon-29.109)*84135-p.getX(i),(41.001-lat)*111060-p.getZ(i))<.008))
  }
  const [a,b]=project(vertices[anchor],view),[c,d]=project(vertices[opposite],view)
  console.log(j,h.toFixed(2),'anchor and opposite dx,dy',[a-x,b-y,c-X,d-Y].map(n=>n.toFixed(1)))
  assert(Math.abs(b-y)<.01&&Math.abs(a-x)<23&&Math.abs(c-X)<14&&Math.abs(d-Y)<9)
 }
 // B is partly obscured at the east end. Report the full offset.
 const [x,y]=project(roofs.get(ordered[2])[2],east)
 console.log('B east upper corner dx,dy',x-548,y-877)
}
