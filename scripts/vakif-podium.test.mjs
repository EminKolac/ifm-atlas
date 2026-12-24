import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {PerspectiveCamera,Vector3} from 'three'
import {alignPhoto} from '../photo-camera.js'
const read=async path=>JSON.parse(await readFile('public/'+path+'.json'))
const bytes=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const {position:p,_kind:k,_tower:t,_source:s}=scene.children[0].geometry.attributes
const {south}=await read('cameras'),{east}=await read('east'),{vakif,dogu}=await read('vakif-views')
function project(view,i){
 const cam=new PerspectiveCamera()
 alignPhoto(cam,view)
 const {x,y}=new Vector3().fromBufferAttribute(p,i).project(cam)
 return [(1+x)*view.size[0]/2,(1-y)*view.size[1]/2]
}
// Indices in the exposed quad are lower left, lower right, upper right,
// upper left. One vertical per wing fixes the levels. Withhold its opposite.
for(const [id,view,fins,cal,check] of [
 [6,south,31,[0,881,832],[1,782,886,778,846]],
 [7,east,24,[1,944,909],[0,304,947,304,915]]
]){
 const glass=[],rib=[],plate=[]
 let lowest=Infinity
 for(let i=0;i<p.count;i++){
  if(t.getX(i)!==id)continue
  const kind=k.getX(i)
  if(kind===id+46)glass.push(i)
  if(kind===49)plate.push(i)
  if(kind===51)rib.push(i)
  if(kind>=48)assert.equal(s.getX(i),3)
  if(kind===id+19)lowest=Math.min(lowest,p.getY(i))
 }
 assert.equal(rib.length,fins*3*4*4)
 assert.equal(glass.length,4)
 const level=p.getY(glass[0]),roof=p.getY(glass[2])
 assert.equal(lowest,level)
 assert.equal(Math.max(...plate.map(i=>p.getY(i))),level)
 const xy=glass.map(i=>project(view,i))
 assert(Math.abs(xy[cal[0]][1]-cal[1])<.001)
 assert(Math.abs(xy[3-cal[0]][1]-cal[2])<.001)
 const residuals=[...xy[check[0]],...xy[3-check[0]]].map((n,i)=>n-check[i+1])
 console.log('Baza',id,level.toFixed(1),roof.toFixed(1),'karşı köşe Δx,Δy',residuals.map(n=>n.toFixed(1)))
 assert(residuals.every((v,i)=>Math.abs(v)<(i%2?6:id===6?46:24)))
 if(id===6){
  // These portrait cameras were fitted at the tower crowns. Report
  // absolute offset as well as span error, even below the image boundary.
  for(const [cam,top,bottom] of [[vakif,1063,1150],[dogu,940,1010]]){
   const a=project(cam,glass[3])[1],b=project(cam,glass[0])[1]
   console.log(cam.size[1],'üst, alt, açıklık Δy', [a-top,b-bottom,(b-a)-(bottom-top)].map(v=>v.toFixed(1)))
   assert(Math.abs((b-a)-(bottom-top))<22)
  }
 }
}
