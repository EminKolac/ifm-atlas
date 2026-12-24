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
// Photo measurements now constrain both ends. Detect the earlier
// rectangular outline only when running in comparison mode.
const legacy=process.argv[2]&&rows(201,4,east).length===6
const near=legacy?[201,4]:[201.975749,.188092]
const far=legacy?[231,-26.6]:[227.241066,-25.48717]
for(const [label,projected,observed,limit] of [
 ['east near',rows(...near,east),[607,685,704,783,802,881],2.6],
 ['east far',rows(...far,east),[595,675,695,776,796],3.4],
 ['north',rows(...near,north),[500,568,586,658,679],5.2]
]){
 assert(projected.length>=observed.length)
 const errors=observed.map((value,i)=>Math.abs(value-projected[i]))
 if(!process.argv[2]){
  assert.equal(projected.length,6)
  assert(Math.max(...errors)<limit,label)
 }
 console.log(label,errors.map(e=>e.toFixed(1)),errors.reduce((a,b)=>a+b)/errors.length)
}

// Display poses have their own errors. Keep the large east offset visible.
const display=await json('viewer-fit')
for(const [label,corner,view,observed,max] of [
 ['east near',near,display.east,[607,685,704,783,802,881],42],
 ['east far',far,display.east,[595,675,695,776,796],42],
 ['north',near,display.north,[500,568,586,658,679],3]
]){
 const predicted=rows(...corner,view)
 const mean=observed.reduce((sum,y,i)=>sum+Math.abs(y-predicted[i]),0)/observed.length
 console.log('Display',label,mean.toFixed(2))
 if(!process.argv[2])assert(mean<max)
}

if(!process.argv[2]){
 assert.equal(points.filter(i=>k.getX(i)===57).length,4)
 const counts=new Map()
 const [dx,dz]=far.map((v,i)=>v-near[i])
 const offset=i=>(dx*(p.getZ(i)-near[1])-dz*(p.getX(i)-near[0]))/Math.hypot(dx,dz)
 const rails=new Set(points.filter(i=>k.getX(i)===3&&Math.abs(offset(i)-.41)<.001).map(i=>p.getY(i)))
 assert.equal(rails.size,12)
 for(const [x,z] of [[192.203333,-4.530833],[221.847399,-35.476012],near,far]){
  assert(points.some(i=>k.getX(i)===6&&p.getY(i)===156&&Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.001))
 }
 for(const i of points){
  if(k.getX(i)!==1)continue
  const d=offset(i)
  if(Math.abs(d-.32)>.001)continue
  const y=p.getY(i).toFixed(2)
  if(!counts.has(y))counts.set(y,new Set())
  counts.get(y).add(p.getX(i))
 }
 assert.deepEqual([...counts.values()].map(v=>v.size/2).sort(),[21,21,22,22])
}

// A tower. The fourth vent is obstructed in the second photo.
const corner=[]
for(let i=0;i<p.count;i++)if(t.getX(i)===4&&[23,2].includes(k.getX(i))&&
 Math.hypot(p.getX(i)-83.9,p.getZ(i)-97.4)<.001)corner.push(p.getY(i))
const levels=[...new Set(corner)].sort((a,b)=>b-a)
assert.equal(levels.filter(y=>y>0).length,9)
const {south}=await json('cameras')
for(const [label,view,at,observed,limit] of [
 ['A south left',south,[44.4+(83.9-44.4)*36/138,136.8+(97.4-136.8)*36/138],[334,422,445,543,566,675,699,817,845],8],
 ['A south right',south,[83.9,97.4],[385,470,492,581,602,699,722],8],
 ['A north',north,[83.9,97.4],[486,545,559,620,635,698,714],11]
]){
 alignPhoto(camera,view)
 const errors=observed.map((row,i)=>Math.abs((1-new Vector3(at[0],levels[i],at[1]).project(camera).y)*view.size[1]/2-row))
 if(!process.argv[2])assert(Math.max(...errors)<limit,label)
 console.log(label,errors.map(v=>v.toFixed(1)).join(' '),errors.reduce((a,b)=>a+b)/errors.length)
}

if(!process.argv[2]){
 const fins=new Map()
 const panels=[58,59,60].map(kind=>{
  let count=0
  for(let i=0;i<p.count;i++)if(t.getX(i)===4&&k.getX(i)===kind)count++
  return count
 })
 assert.deepEqual(panels,[4,16,4])
 for(let i=0;i<p.count;i++){
  if(t.getX(i)!==4||k.getX(i)!==3)continue
  const x=p.getX(i)-83.9,z=p.getZ(i)-97.4
  const d=(39.4*x+39.5*z)/Math.hypot(39.4,39.5)
  if(Math.abs(d-.32)>.001)continue
  const y=p.getY(i)
  if(!fins.has(y))fins.set(y,new Set())
  fins.get(y).add(p.getX(i))
 }
 const counts=[...fins.keys()].sort((a,b)=>b-a).map(y=>fins.get(y).size/2)
 assert.deepEqual(counts,[27,27,28,28,27,27,15,15])
}
