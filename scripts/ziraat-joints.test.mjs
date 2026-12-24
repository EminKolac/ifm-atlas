import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {PerspectiveCamera,Vector3} from 'three'
import {alignPhoto} from '../photo-camera.js'

const json=async path=>JSON.parse(await readFile('public/'+path+'.json'))
const bytes=await readFile(process.argv[2]??'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const geo=scene.children[0].geometry
const {position:p,_tower:id,_kind:k}=geo.attributes
const camera=new PerspectiveCamera()
const {ziraat}=await json('viewer-fit'),{west}=await json('cameras')

// Project the triangles themselves. Sort strips by elevation so removing
// one cannot silently rematch all subsequent observations by proximity.
function strips(tower){
 const faces=[]
 for(let j=0;j<geo.index.count;j+=3){
  const i=geo.index.getX(j)
  if(id.getX(i)!==tower||k.getX(i)!==2)continue
  const face=[0,1,2].map(m=>new Vector3().fromBufferAttribute(p,geo.index.getX(j+m)))
  faces.push({face,top:Math.max(...face.map(v=>v.y))})
 }
 const groups=[]
 for(const {face,top} of faces.sort((a,b)=>b.top-a.top)){
  if(!groups.length||groups.at(-1).top-top>1)groups.push({top,faces:[]})
  groups.at(-1).faces.push(face)
 }
 return groups
}
function section({faces},x,view,scale){
 const [w,h]=view.size.map(v=>v*scale)
 const hits=[]
 for(const f of faces){
  const v=f.map(p=>p.clone().project(camera))
  for(let i=0;i<3;i++){
   const a=v[i],b=v[(i+1)%3],t=(2*x/w-1-a.x)/(b.x-a.x)
   if(t>=0&&t<=1)hits.push(a.clone().lerp(b,t))
  }
 }
 assert(hits.length>0,'Missing strip at '+x)
 const nearest=Math.min(...hits.map(p=>p.z))
 const rows=hits.filter(p=>p.z-nearest<.00001).map(p=>(1-p.y)*h/2)
 return (Math.max(...rows)+Math.min(...rows))/2
}
// Different image columns to the fitting rays. Omit roof extremities
// and bands behind the foreground wings. Indices are zero-based.
const A=strips(2),B=strips(3)
const baseline=!!process.argv[2]
if(!baseline)assert.deepEqual([A.length,B.length],[47,32])
const limits={718:[1.2,2],679:[.6,1.5],379:[7.8,13],1386:[6.1,11],1198:[5,8.2]}
console.log('Ziraat bands',A.length,B.length)
for(const [view,scale,bands,x,start,rows] of [
 ...(A.length===47?[[ziraat,1,A,718,41,[956,975,994,1013,1034]]]:[]),
 [ziraat,1,A,679,1,[270,286,302,318,335,351,367,384,400,417,433,450,466,483,500,516,533,550,567,584,601,618,635,652,670,687,704,722,740,757,775,793,811,828,847,865,883]],
 [ziraat,1,B,379,1,[339,356,374,392,409,427,444,462,480,498,516,534,552,570,588,606,624,642,661,679,698,717,735,754,773,793,812,831]],
 [west,2,A,1386,2,[308,318,330,341,352,363,374,385,396,407,419,430,441,452,463,474,485,496,506,517,528,539,550,561,572,583,594,605,616,626,637,648,659,670,681]],
 [west,2,B,1198,1,[359,370,382,394,405,417,428,440,451,462,474,485,497,508,520,531,542,554,565,576,588,599,611,622,633,644,656,667,678,690,701]]
]){
 alignPhoto(camera,view)
 const errors=rows.map((y,j)=>Math.abs(section(bands[start+j],x,view,scale)-y))
 const mean=errors.reduce((a,b)=>a+b,0)/errors.length
 if(!baseline){
  const [avg,max]=limits[x]
  assert(mean<=avg&&Math.max(...errors)<=max,'Ziraat strip displacement at x='+x)
 }
 console.log(x,rows.length,mean.toFixed(2),Math.max(...errors).toFixed(2))
}
