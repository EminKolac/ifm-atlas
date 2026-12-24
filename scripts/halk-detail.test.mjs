// Test the packed roof step and vent edges in source pixels. Use the
// full source coordinates even when the viewer magnifies the facade.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {PerspectiveCamera,Vector3,Raycaster,DoubleSide,MeshBasicMaterial} from 'three'
import {alignPhoto} from '../photo-camera.js'

const json=async path=>JSON.parse(await readFile(path+'.json'))
const detail=await json('public/halk-detail')
const controls=await json('model/halk-detail')
const bytes=await readFile(process.argv[2]||'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
 bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const mesh=scene.children[0]
mesh.material=new MeshBasicMaterial({side:DoubleSide})
const {position:p,_tower:id,_kind:k,uv}=mesh.geometry.attributes
const points=[]
for(let i=0;i<p.count;i++)if(id.getX(i)===5)points.push(i)
const coord=i=>new Vector3().fromBufferAttribute(p,i)
const panels=points.filter(i=>k.getX(i)===24)
const [l,t,w,h]=detail.crop
assert.deepEqual(controls.crop,detail.crop)
const full=new PerspectiveCamera(),focus=new PerspectiveCamera()
alignPhoto(focus,detail)
alignPhoto(full,{...detail,crop:undefined})
const screen=(pt,camera=full,size=detail.size)=>{
 const v=pt.clone().project(camera)
 return [(1+v.x)*size[0]/2,(1-v.y)*size[1]/2]
}
const height=Math.max(...panels.map(i=>p.getY(i)))
const cap=points.filter(i=>k.getX(i)===6&&p.getY(i)===156)
const ledge=points.filter(i=>k.getX(i)===6&&p.getY(i)===height)
console.log('Halkbank B cap and ledge',cap.length,ledge.length)
if(!process.argv[2]){
 assert.equal(cap.length,4)
 assert.equal(ledge.length,10)
 assert.deepEqual([...new Set(panels.map(i=>uv.getX(i)))].sort(),[0,1,2,3,4,5])
 for(const kind of [72,73])assert.equal(points.filter(i=>k.getX(i)===kind).length,4)
 for(const [j,xyz] of controls.xyz.entries()){
  if(controls.labels[j]==='antenna')continue
  const target=new Vector3(...xyz)
  assert(points.some(i=>coord(i).distanceTo(target)<.001),controls.labels[j])
 }
 for(const xyz of controls.rail){
  const target=new Vector3(...xyz)
  const pair=points.filter(i=>k.getX(i)===1&&Math.hypot(p.getX(i)-target.x,p.getZ(i)-target.z)<.001)
  const ys=[...new Set(pair.map(i=>p.getY(i)))].filter(y=>Math.abs(y-target.y)<.4)
  assert.equal(ys.length,2)
  assert(Math.abs((ys[0]+ys[1])/2-target.y)<.001)
 }
}
for(const i of panels){
 const [x,y]=screen(coord(i)), [a,b]=screen(coord(i),focus,[w,h])
 assert(Math.hypot(x-l-a,y-t-b)<1e-6)
 assert(a>=0&&a<=w&&b>=0&&b<=h)
}
const ray=new Raycaster()
ray.setFromCamera({x:0,y:0},focus)
const first=ray.intersectObject(mesh,false)[0]
assert.equal(id.getX(first.face.a),5)
const cameras=[(await json('public/viewer-fit')).east,(await json('public/east')).east,detail]
for(const [j,view] of cameras.entries()){
 const cam=new PerspectiveCamera()
 alignPhoto(cam,{...view,crop:undefined})
 const errors=[]
 for(const [x,observed] of [[201.97575,[685,704,783,802]],[227.24106,[675,695,776,796]]]){
  const levels=panels.filter(i=>Math.abs(p.getX(i)-x)<.001).sort((a,b)=>p.getY(b)-p.getY(a))
  assert.equal(levels.length,6)
  for(const [m,row] of observed.entries())errors.push(Math.abs(screen(coord(levels[m+1]),cam)[1]-row))
 }
 const mean=errors.reduce((a,b)=>a+b,0)/errors.length
 console.log(['campus','initial','detail'][j],mean.toFixed(2),Math.max(...errors).toFixed(2))
 if(j===2)assert(mean<1.1&&Math.max(...errors)<2)
}

// The recessed crown has an exposed left edge before the screens begin.
// Do not mix these extra observations into the 138-point skyline series.
for(const [view,rows,left] of [[detail,[574,580,586,590],486],[(await json('public/viewer-fit')).north,[460,465,470],166]]){
 const camera=new PerspectiveCamera()
 alignPhoto(camera,{...view,crop:undefined})
 const {index}=mesh.geometry
 const xs=rows.map(row=>{
  let x=Infinity
  for(let j=0;j<index.count;j+=3){
   if(id.getX(index.getX(j))!==5)continue
   const tri=[0,1,2].map(m=>screen(coord(index.getX(j+m)),camera,view.size))
   for(let m=0;m<3;m++){
    const [a,b]=tri[m],[c,d]=tri[(m+1)%3]
    if((b>row)!==(d>row))x=Math.min(x,a+(row-b)*(c-a)/(d-b))
   }
  }
  return x
 })
 const mean=xs.reduce((sum,x)=>sum+Math.abs(x-left),0)/rows.length
 if(!process.argv[2])assert(mean<(view===detail?5.6:1.2))
 console.log('Crown',left,xs.map(x=>x.toFixed(1)),mean.toFixed(2))
}
