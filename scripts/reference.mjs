// Test-only, in memory. No external geometry enters the production asset.
import * as T from 'three'
import assert from 'node:assert/strict'
const names=['CBRT','ZiraatA','ZiraatB','HalkA','HalkB','VakifA','VakifB']
export function reference(scene,towers,blocks,yOffset=0,skip=-1){
 const pos=[],ids=[],indices=[],centers=[]
 for(const [i,name] of names.entries()){
  const low=new T.Vector2(Infinity,Infinity),high=new T.Vector2(-Infinity,-Infinity)
  const meshes=[]
  let max=-Infinity
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{
   if(!o.isMesh||o.name.split('|')[0]!==name)return
   const v=o.geometry.attributes.position,idx=o.geometry.index.array
   const points=Array.from({length:v.count},(_,j)=>new T.Vector3().fromBufferAttribute(v,j).applyMatrix4(o.matrixWorld))
   const start=ids.length
   for(const p of points){pos.push(p.x,p.y+yOffset,p.z);ids.push(i+1);max=Math.max(max,p.y)}
   for(const j of idx)indices.push(start+j)
   meshes.push({points,idx})
  })
  assert(meshes.length>0,name)
  const level=max*.6
  for(const {points,idx} of meshes){
   for(let j=0;j<idx.length;j++){
    const a=points[idx[j]],b=points[idx[j%3===2?j-2:j+1]]
    if((a.y>level)===(b.y>level))continue
    const c=a.clone().lerp(b,(level-a.y)/(b.y-a.y)),q=new T.Vector2(c.x,c.z)
    low.min(q);high.max(q)
   }
  }
  const p=blocks.find(b=>b[0]===towers[i].osm)[2]
  const [u,v]=[0,1].map(k=>(Math.min(...p.map(pt=>pt[k]))+Math.max(...p.map(pt=>pt[k])))/2)
  centers.push([(low.x+high.x)/2,(low.y+high.y)/2,u,v])
 }
 const subset=centers.filter((_,i)=>i!==skip)
 const [x,z,u,v]=centers[0].map((_,j)=>subset.reduce((n,r)=>n+r[j],0)/subset.length)
 let dot=0,cross=0
 for(const [a,b,c,d] of subset){
  dot+=(a-x)*(c-u)+(b-z)*(d-v)
  cross+=(a-x)*(d-v)-(b-z)*(c-u)
 }
 const theta=Math.atan2(cross,dot),C=Math.cos(theta),S=Math.sin(theta)
 const project=(a,b)=>[(a-x)*C-(b-z)*S+u,(a-x)*S+(b-z)*C+v]
 const errors=centers.map(([a,b,c,d])=>{const [X,Z]=project(a,b);return Math.hypot(X-c,Z-d)})
 console.error('rotation',theta*180/Math.PI,'center residuals (m)',errors.map(n=>n.toFixed(1)).join(' '))
 for(let j=0;j<pos.length;j+=3)[pos[j],pos[j+2]]=project(pos[j],pos[j+2])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('_tower',new T.Uint8BufferAttribute(ids,1))
 g.setIndex(indices)
 return g
}
