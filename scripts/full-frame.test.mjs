import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PerspectiveCamera,Vector3,Vector2,Raycaster,DoubleSide,MeshBasicMaterial} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {alignPhoto} from '../photo-camera.js'

const json=async name=>JSON.parse(await readFile('public/'+name+'.json'))
const originals={...await json('vakif-views'),...await json('vakif26')}
const frames=await json('full-frame')
const bytes=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const {_kind:k,position:p}=scene.children[0].geometry.attributes
const mesh=scene.children[0]
mesh.material=new MeshBasicMaterial({side:DoubleSide})
const glass=[]
for(let i=0;i<p.count;i++)if(k.getX(i)===52)glass.push(new Vector3().fromBufferAttribute(p,i))
assert.equal(glass.length,4)
const camera=new PerspectiveCamera()
function screen(view,point){
 alignPhoto(camera,view)
 const {x,y}=point.clone().project(camera)
 return [(1+x)*view.size[0]/2,(1-y)*view.size[1]/2]
}
let count=0
assert.deepEqual(Object.keys(frames).sort(),['dogu','vakif','vakif26'])
for(const [key,view] of Object.entries(frames)){
 const original=originals[key]
 alignPhoto(camera,view)
 // A numerical match still fails if terrain hides the model in the viewer.
 const ray=new Raycaster()
 ray.setFromCamera(new Vector2(.25,0),camera)
 const hit=ray.intersectObject(mesh,false)[0]
 assert(hit&&[25,26].includes(k.getX(hit.face.a)),key+' view obstructed')
 assert.equal(view.photo,key)
 assert.deepEqual(view.size,original.size)
 assert.equal(view.camera.length,10)
 assert.deepEqual(view.marks.slice(0,-2),original.marks)
 assert.deepEqual(view.xyz.slice(0,-2),original.xyz)
 assert.equal(view.checks.length,key==='dogu'?1:2)
 for(const [i,pt] of view.xyz.entries()){
  const v=new Vector3(...pt)
  if(i>=view.xyz.length-2)assert(v.distanceTo(glass[view.xyz.length+1-i])<.001)
  const [x,y]=screen(view,v)
  const [u,r]=view.marks[i]
  assert(Math.abs(Math.hypot(x-u,y-r)-view.errors[i])<.006)
 }
 for(const [i,[u,r]] of view.checks.entries()){
  assert(!view.xyz.some(q=>new Vector3(...q).distanceTo(glass[i])<.001))
  const [x,y]=screen(view,glass[i])
  const [,oldY]=screen(original,glass[i])
  console.log(key,i,'Δy', (oldY-r).toFixed(1),'→',(y-r).toFixed(1),'Δx',(x-u).toFixed(1))
  assert(Math.abs(y-r)<14&&Math.abs(x-u)<14)
  assert(Math.abs(y-r)<Math.abs(oldY-r))
  count++
 }
}
assert.equal(count,5)
