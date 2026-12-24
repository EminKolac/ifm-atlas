import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {ground} from '../model/ground.js'
import assert from 'node:assert/strict'
const glb=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
const floor=ground(scene.children[0].geometry)
import {avenuePoint,walks,beds} from '../model/avenue.js'
const {transform}=JSON.parse(await readFile('public/plan.json'))
const world=p=>avenuePoint(p,transform)
assert.equal(floor(45,-24),null) // former spawn, now inside the south roof projection
for(const polygon of beds){
 const middle=[0,1].map(k=>polygon.reduce((sum,p)=>sum+p[k],0)/polygon.length)
 assert.equal(floor(...world(middle)),null)
}
for(const [label,p,q] of walks){
 const steps=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])*.2/.1)
 for(let i=0;i<=steps;i++){
  const h=floor(...world(p.map((v,j)=>v+(q[j]-v)*i/steps)))
  assert.ok(h!==null&&Math.abs(h-.56)<.01,label+' '+i)
 }
 console.log(label,steps+1)
}
const [x,z]=world([540,362])
assert.notEqual(floor(x,z),null)
assert.equal(floor(2010,0),null)
assert.equal(floor(-36,12),null)
let blocked=0,samples=0
for(let i=0;i<360;i++){
 let y=floor(x,z)
 const angle=i*Math.PI/180
 for(let step=1;step<=900;step++){
  const h=floor(x+.2*step*Math.sin(angle),z+.2*step*Math.cos(angle))
  if(h===null){blocked++;break}
  if(Math.abs(h-y)>.85)break
  assert(Number.isFinite(h))
  y=h;samples++
 }
}
assert(blocked>200&&samples>10000)
console.log({blocked,samples})
