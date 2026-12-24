// Inspect packed vertical edges. No imports from the procedural generators.
// Works with a previous GLB as an argument for before/after comparison.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const bytes=await readFile(process.argv[2]||'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const offices=JSON.parse(await readFile('public/offices.json'))
const geo=scene.children[0].geometry
const {position:p,_tower:t,_kind:k}=geo.attributes
function edges(id,side,depth){
 const ring=offices[id-8].envelope
 const [x,z]=ring[side],[X,Z]=ring[(side+1)%ring.length]
 const len=Math.hypot(X-x,Z-z),a=(X-x)/len,b=(Z-z)/len
 const columns=new Set()
 for(let i=0;i<geo.index.count;i+=3){
  for(let j=0;j<3;j++){
   const l=geo.index.getX(i+j),r=geo.index.getX(i+(j+1)%3)
   if(t.getX(l)!==id||k.getX(l)!==1||Math.abs(p.getY(l)-p.getY(r))<30)continue
   if(p.getX(l)!==p.getX(r)||p.getZ(l)!==p.getZ(r))continue
   const u=p.getX(l)-x,v=p.getZ(l)-z
   if(!depth.some(d=>Math.abs(-b*u+a*v-d)<.002))continue
   columns.add(Math.round(1000*(u*a+v*b)/len))
  }
 }
 return [...columns].sort((a,b)=>a-b)
}
function bays(cols){
 assert.equal(cols.length%2,0)
 return cols.length/2-1
}
const corner=edges(12,0,[.38,.4]),east=edges(13,2,[.38])
const rows=new Set()
for(let i=0;i<p.count;i++)if(t.getX(i)===16&&k.getX(i)===54)rows.add(p.getY(i))
const result=[bays(corner.filter(x=>x<500)),bays(corner.filter(x=>x>500)),bays(east),rows.size-1]
console.log('West L/R, NE bays, courtyard courses',result)
if(!process.argv[2]){
 assert.deepEqual(result,[6,6,14,9])
 assert.equal(edges(16,0,[.28]).length,42)
}
// Lower windows at native y=1940. Score every observation against its
// nearest opening. Bay count above separately detects missing openings.
function openings(cols){
 const centers=[]
 for(let i=1;i+1<cols.length;i+=2)centers.push(41+490*(cols[i]+cols[i+1])/2000)
 return centers
}
const glass=[...openings(corner.filter(x=>x<500)),...openings(corner.filter(x=>x>500))]
const observed=[65,97,125,150,174,203,371,403,427,450,478,508]
const errors=observed.map(x=>Math.min(...glass.map(u=>Math.abs(u-x)))).sort((a,b)=>a-b)
const median=(errors[5]+errors[6])/2
console.log('Lower windows, local median / peak px',median.toFixed(2),errors.at(-1).toFixed(2))
if(!process.argv[2])assert(median<1.2&&errors.at(-1)<3.3)
