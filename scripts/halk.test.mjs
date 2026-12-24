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
const points=[]
for(let i=0;i<p.count;i++)if(t.getX(i)===5)points.push(i)
function rows(x,z,view){
 alignPhoto(camera,view)
 const elevations=new Set(points.filter(i=>k.getX(i)===24&&
  Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.01).map(i=>p.getY(i)))
 return [...elevations].sort((a,b)=>b-a).map(y=>
  (1-new Vector3(x,y,z).project(camera).y)*view.size[1]/2)
}
// Read the far end of the screen and the second photograph separately.
// Only the east near corner was used to set the screen heights.
for(const [label,projected,observed,limit] of [
 ['east near',rows(201,4,east),[607,685,704,783,802,881],.01],
 ['east far',rows(231,-26.6,east),[595,675,695,776,796],2],
 ['north',rows(201,4,north),[500,568,586,658,679],7]
]){
 assert(projected.length>=observed.length)
 const errors=observed.map((value,i)=>Math.abs(value-projected[i]))
 if(!process.argv[2]){
  assert.equal(projected.length,6)
  assert(Math.max(...errors)<limit,label)
 }
 console.log(label,errors.map(e=>e.toFixed(1)),errors.reduce((a,b)=>a+b)/errors.length)
}

if(!process.argv[2]){
 assert.equal(points.filter(i=>k.getX(i)===57).length,4)
 const counts=new Map()
 for(const i of points){
  if(k.getX(i)!==1)continue
  const x=p.getX(i)-201,z=p.getZ(i)-4
  const d=(30*z+30.6*x)/Math.hypot(30,30.6)
  if(Math.abs(d-.32)>.001)continue
  const y=p.getY(i).toFixed(2)
  if(!counts.has(y))counts.set(y,new Set())
  counts.get(y).add(p.getX(i))
 }
 assert.deepEqual([...counts.values()].map(v=>v.size/2).sort(),[21,21,22,22])
}
