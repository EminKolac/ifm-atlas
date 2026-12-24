// Silhouette checks use horizontal scan lines separate from the vertical
// roof observations. No part of the construction imports these samples.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {PerspectiveCamera,Vector3,Raycaster,DoubleSide,MeshBasicMaterial} from 'three'
import {alignPhoto} from '../photo-camera.js'

const json=async name=>JSON.parse(await readFile('public/'+name+'.json'))
const bytes=await readFile(process.argv[2]??'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
 bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const mesh=scene.children[0]
mesh.material=new MeshBasicMaterial({side:DoubleSide})
const {position:p,_tower:t,_source:s,_kind:k}=mesh.geometry.attributes
const idx=mesh.geometry.index.array
const office=(await json('offices'))[9]
assert.equal(office.osm,1238012473)
const faces=[],vertices=new Set()
for(let i=0;i<idx.length;i+=3){
 if(t.getX(idx[i])!==17)continue
 const tri=[idx[i],idx[i+1],idx[i+2]]
 for(const j of tri){
  assert.equal(t.getX(j),17)
  assert.equal(s.getX(j),3)
  vertices.add(j)
 }
 faces.push(tri)
}
if(!faces.length&&process.argv[2]){
 console.log('No selectable southeast wing in this model')
 process.exit(0)
}
const points=[...vertices],roof=Math.max(...points.map(i=>p.getY(i)))
assert(Math.abs(roof-office.h)<.001)
assert(roof>124&&roof<126)
assert.equal(points.filter(i=>k.getX(i)===74).length,12)
assert.equal(points.filter(i=>k.getX(i)===75).length,84)
const camera=new PerspectiveCamera(),ray=new Raycaster()
const views={...await json('cameras'),...await json('vakif-views'),...await json('viewer-fit')}
for(const [key,corner,observed] of [
 ['dogu',[816,461],[[595,768],[683,771],[744,773],[827,776],[895,778]]],
 ['vakif',[894,439],[[581,852],[686,863],[753,872],[823,882],[914,894],[986,904]]],
 ['south-roof',[940,455],[[540,919],[614,934],[687,949]]],
 ['south',[940,455],[[540,919],[614,934],[687,949]]]
]){
 const view=views[key],[w,h]=view.size
 alignPhoto(camera,view)
 const screen=new Map(points.map(i=>{
  const q=new Vector3().fromBufferAttribute(p,i).project(camera)
  return [i,[(1+q.x)*w/2,(1-q.y)*h/2]]
 }))
 const cap=points.filter(i=>Math.abs(p.getY(i)-roof)<.001)
 const [x,y]=screen.get(cap.reduce((a,b)=>p.getX(a)<p.getX(b)?a:b))
 const errors=[]
 for(const [row,expected] of observed){
  let left=Infinity
  for(const tri of faces)for(let i=0;i<3;i++){
   const [u,v]=screen.get(tri[i]),[r,z]=screen.get(tri[(i+1)%3])
   if((v>row)!==(z>row))left=Math.min(left,u+(r-u)*(row-v)/(z-v))
  }
  assert(Number.isFinite(left))
  errors.push(Math.abs(left-expected))
 }
 const testX=key.startsWith('south')?952:913,testY=key.startsWith('south')?550:760
 ray.setFromCamera({x:2*testX/w-1,y:1-2*testY/h},camera)
 const first=ray.intersectObject(mesh,false)[0]
 assert.equal(t.getX(first.face.a),17)
 const mean=errors.reduce((s,e)=>s+e,0)/errors.length
 const [dx,dy,avg]=({dogu:[1,2.5,8],vakif:[33,3,21],south:[33,90,39],'south-roof':[17,11,19]})[key]
 assert(Math.abs(x-corner[0])<dx&&Math.abs(y-corner[1])<dy&&mean<avg,key)
 console.log(key,'cap dx/dy',(x-corner[0]).toFixed(1),(y-corner[1]).toFixed(1),'left',errors.map(e=>e.toFixed(1)),mean.toFixed(2))
}
