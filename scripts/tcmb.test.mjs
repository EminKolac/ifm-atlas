// The north view is used to recover heights. East is a separate check
// on the two visible tips and was not used to compute those heights.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {pavilions,projectPlan} from '../model/banks/tcmb-podium.js'
const json=async file=>JSON.parse(await readFile('public/'+file+'.json'))
const {transform}=await json('plan')
const {north}=await json('cameras'),{east}=await json('east')
const bytes=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const {position:p,_source:s,_tower:t}=scene.children[0].geometry.attributes
function image({camera,size},[X,Y,Z]){
 const [x,y,z,a,b,f,d]=camera
 const depth=(x-X)*Math.sin(a)+(z-Z)*Math.cos(a)
 const k=f/(depth*Math.cos(b)+(Y-y)*Math.sin(b))
 return [size[0]/2+k*((X-x)*Math.cos(a)-(Z-z)*Math.sin(a)),size[1]/2+d-k*((Y-y)*Math.cos(b)-depth*Math.sin(b))]
}
const observations={
 east:[[422,665],[764,801]],
 north:[[586,684],[844,820]],
 south:[[327,690],null]
}
assert.deepEqual(pavilions.map(p=>p.name),Object.keys(observations))
for(const {center,name} of pavilions){
 const [X,Z]=projectPlan(transform,center)
 let top=-Infinity
 for(let i=0;i<p.count;i++){
  if(t.getX(i)!==1||s.getX(i)!==3)continue
  if(Math.hypot(p.getX(i)-X,p.getZ(i)-Z)<2)top=Math.max(top,p.getY(i))
 }
 assert(Number.isFinite(top))
 for(const [j,cam] of [north,east].entries()){
  const target=observations[name][j]
  if(!target)continue
  const [u,v]=image(cam,[X,top,Z])
  const error=Math.hypot(u-target[0],v-target[1])
  console.log(name,j?'east':'north',u.toFixed(1),v.toFixed(1),error.toFixed(1)+' px')
  if(!j)assert(Math.abs(v-target[1])<.01)
  assert(error<(j?30:15))
 }
}
