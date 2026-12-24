// Measure the new offices independently of the seven-bank benchmark.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {kpf} from '../model/west.js'
const bytes=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const geo=scene.children[0].geometry
const {position:p,_source:s,_tower:t,_kind:k}=geo.attributes
const offices=JSON.parse(await readFile('public/offices.json')).filter(o=>!o.externalPhoto&&!o.region)
const cameras={...JSON.parse(await readFile('public/cameras.json')),kpf}
assert.equal(offices.length,3)
for(const [j,o] of offices.entries()){
 let top=0
 for(let i=0;i<p.count;i++)if(t.getX(i)===8+j){
  assert.equal(s.getX(i),3)
  top=Math.max(top,p.getY(i))
 }
 assert(top>0&&Math.abs(o.h-top)<.001)
}
const marks=[
 ['ziraat',8,518,null,274],['ziraat',8,730,null,274],
 ['west',8,250,480,566],['west',8,269,480,566],
 ['west',9,310,null,505],['west',9,345,null,505],
 ['kpf',8,300,361,465],['kpf',8,400,361,465],
 ['kpf',9,386,70,174],['kpf',9,422,70,174],
 ['kpf',10,386,225,321],['kpf',10,421,225,321]
]
function project(c,i){
 const [x,y,z,a,b,f,d]=c.camera
 const u=p.getX(i)-x,v=p.getY(i)-y,w=p.getZ(i)-z
 const depth=-u*Math.sin(a)-w*Math.cos(a)
 const k=f/(depth*Math.cos(b)+v*Math.sin(b))
 return [c.size[0]/2+k*(u*Math.cos(a)-w*Math.sin(a)),c.size[1]/2+d-k*(v*Math.cos(b)-depth*Math.sin(b))]
}
const result=[]
for(const [key,id,row,left,right] of marks){
 const idx=geo.index.array,edges=[]
 for(let i=0;i<idx.length;i+=3){
  if(t.getX(idx[i])!==id)continue
  // On the short pair the bridge hides the rear edges. The observed
  // endpoints are the front face corners, not the outer silhouette.
  if(key==='kpf'&&id!==8){
   if(k.getX(idx[i])!==11)continue
   const [a,b]=offices[id-8].envelope.slice(2,4)
   const onFace=j=>Math.min(...[a,b].map(([x,z])=>Math.hypot(p.getX(j)-x,p.getZ(j)-z)))<.001
   if(![0,1,2].every(j=>onFace(idx[i+j])))continue
  }
  const pts=[0,1,2].map(j=>project(cameras[key],idx[i+j]))
  for(let j=0;j<3;j++){
   const [u,v]=pts[j],[x,y]=pts[(j+1)%3]
   if((v>row)!==(y>row))edges.push(u+(x-u)*(row-v)/(y-v))
  }
 }
 assert(edges.length)
 for(const [obs,pred] of [[left,Math.min(...edges)],[right,Math.max(...edges)]])if(obs!=null){
  result.push({key,id,row,obs,pred,error:Math.abs(pred-obs)})
 }
}
assert.equal(result.length,20)
for(const id of [8,9,10]){
 const rows=result.filter(r=>r.id===id),d=rows.map(r=>r.error).sort((a,b)=>a-b)
 const median=(d[d.length/2-1]+d[d.length/2])/2
 assert.equal(d.length,[10,6,4][id-8])
 assert(median<[13.6,32.1,34.2][id-8]&&d.at(-1)<[32.2,38.6,35.5][id-8])
 console.log(offices[id-8].short,d.length,median.toFixed(1),d.at(-1).toFixed(1))
}
