// Intersect the observed horizontal bands with the packed envelope.
// Facade strips themselves are excluded to keep regeneration idempotent.
import {readFile,writeFile} from 'node:fs/promises'
import {PerspectiveCamera,Vector3,Vector2,Raycaster} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {alignPhoto} from '../photo-camera.js'
import assert from 'node:assert/strict'

// ziraat.jpg, 960x1280. Sample on the rounded, exposed ends of the towers.
const observations=[
 [689,[259,270,287,303,319,335,351,368,384,400,417,433,449,466,483,499,516,533,549,566,583,600,617,634,652,669,686,704,721,739,756,774,792,810,828,846,864,883,901,921,936,955,974,993,1012,1032,1051]],
 [388,[318,340,357,375,392,410,427,445,463,480,498,516,534,552,570,588,606,624,642,661,679,698,716,735,754,773,792,811,831,850,870,890]]
]
const bytes=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const geo=scene.children[0].geometry
const {position:p,_tower:id,_kind:k}=geo.attributes
const cam=new PerspectiveCamera(),caster=new Raycaster()
const view=JSON.parse(await readFile('public/viewer-fit.json')).ziraat
const west=JSON.parse(await readFile("public/cameras.json")).west
const vertices=[new Vector3(),new Vector3(),new Vector3()],hit=new Vector3()
const first=[]
function sample(i,x,y,v,scale=1){
 alignPhoto(cam,v)
 // Below the reflection, use the unobstructed run farther right.
 const column=i===0&&y>936?733:x
 caster.setFromCamera(new Vector2(2*column/(scale*v.size[0])-1,1-2*y/(scale*v.size[1])),cam)
 let point=null,distance=Infinity
 for(let j=0;j<geo.index.count;j+=3){
  const a=geo.index.getX(j)
  if(id.getX(a)!==i+2||![21+i,19,6].includes(k.getX(a)))continue
  vertices.forEach((v,m)=>v.fromBufferAttribute(p,geo.index.getX(j+m)))
  if(!caster.ray.intersectTriangle(...vertices,false,hit))continue
  const d=hit.distanceTo(cam.position)
  if(d<distance){distance=d;point=hit.clone()}
 }
 assert(point,'No envelope at '+x+','+y)
 return point
}
// west.jpg at native resolution, both ends of the shorter tower visible.
const westRows=[347,359,370,382,394,405,417,428,439,451,462,474,485,497,508,519,531,542,553,565,576,588,599,610,621,633,644,655,667,678,689,701]
assert.equal(westRows.length,observations[1][1].length)
const heights=observations.map(([x,rows],i)=>rows.map((y,j)=>{
 const point=sample(i,x,y,view)
 if(j===0)first.push([+point.x.toFixed(5),+point.z.toFixed(5)])
 const front=+point.y.toFixed(3)
 if(!i)return front
 const back=+sample(i,1190,westRows[j],west,2).y.toFixed(3)
 return +((front+back)/2).toFixed(3)
}))
for(const ring of heights)assert(ring.every((y,i)=>i===0||y<ring[i-1]))
await writeFile('model/banks/ziraat-joints.json',JSON.stringify(heights.map((levels,i)=>({first:first[i],levels})))+'\n')
