import {eastWing} from './east-wing.js'
import {skylineBuilding} from './skyline.js'
import {halkPodium} from './banks/halk-podium.js'
import {halkB} from './banks/halk-b.js'
import {buildGardens} from "./gardens.js"
import {vakifPodium} from './banks/vakif-podium.js'
import {avenue} from "./avenue.js"
import {bridgeGeometry,lines,covered,approaches,approachGeometry} from './bridges.js'
import {northBlocks} from './north.js'
import {mosque} from './mosque.js'
import {westBlocks} from './west.js'
import {ziraatPodium} from './banks/ziraat-podium.js'
import {podium} from './banks/tcmb-podium.js'
import {tcmb} from './banks/tcmb.js'
import {ziraat} from './banks/ziraat.js'
import {halk} from './banks/halk.js'
import {vakif} from './banks/vakif.js'
import * as T from 'three'
export function compile(map,site,cameras){
 const {sin,cos,PI,hypot}=Math
 const pos=[],uv=[],kind=[],indices=[],evidence=[]
 let source=0
 function v([x,z],y,u,w,k){pos.push(x,y,z);uv.push(u,w);kind.push(k);evidence.push(source)}
 function quad(a,b,c,d,y,h,k,l=1,t=1,u=0,w=0){
  let n=kind.length
  v(a,y,u,w,k);v(b,y,l+u,w,k);v(c,h,l+u,t+w,k);v(d,h,u,t+w,k)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 function fill(p,y,k){
  let n=kind.length
  for(const a of p)v(a,y,a[0],a[1],k)
  for(const f of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[]))indices.push(...f.map(i=>n+i))
 }
 function ring(x,z,rx,rz,count=4,r=0){
  return Array.from({length:count},(_,i)=>{
   let a=i*2*PI/count,b=rx*cos(a),c=rz*sin(a)
   return [x+b*cos(r)-c*sin(r),z+c*cos(r)+b*sin(r)]
  })
 }
 function prism(p,y,h,k,q=p,roof=6){
  let u=0
  p.forEach((a,i)=>{
   let j=(i+1)%p.length,b=p[j],l=hypot(a[0]-b[0],a[1]-b[1])
   quad(a,b,q[j],q[i],y,h,k,l,h-y,u,y);u+=l
  })
  if(roof)fill(q,h,roof)
 }
 function line(a,b,w,y,k){
  let x=b[0]-a[0],z=b[1]-a[1],l=hypot(x,z)
  if(!l)return
  let dx=z*w/l/2,dz=-x*w/l/2
  quad([a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz],[b[0]-dx,b[1]-dz],[a[0]-dx,a[1]-dz],y,y,k,l,w)
 }
 const elev=map.elevation
 // Terrain shares vertices, without a flat plane hiding low areas.
 for(let j=0;j<=160;j++)for(let i=0;i<=160;i++){
  let x=i*25-2000,z=j*25-2000,n=kind.length
  v([x,z],elev(x,z)-.48,x,z,7)
  if(i&&j)indices.push(n-162,n-161,n,n-162,n,n-1)
 }
 // Vertical offsets on coplanar map layers prevent depth fighting. They are display offsets.
 function print(poly,k,y=.12){
  let first=kind.length;fill(poly,y,k)
  for(let i=first;i<kind.length;i++)pos[i*3+1]+=elev(pos[i*3],pos[i*3+2])
 }
 for(const [index,[w,road,p]] of map.roads.entries()){
  if(covered(index)||approaches.has(index))continue
  const bridge=lines.has(index)
  source=bridge?4:0
  for(let i=1;i<p.length;i++){
   const [ax,az]=p[i-1],[bx,bz]=p[i],dx=bx-ax,dz=bz-az,l=hypot(dx,dz)
   if(!l)continue
   const count=Math.ceil(l/10)
   for(let j=0;j<count;j++){
    const a=[ax+dx*j/count,az+dz*j/count],b=[ax+dx*(j+1)/count,az+dz*(j+1)/count],n=kind.length
    line(a,b,w||1,bridge?.57:.25,bridge?42:['path','pedestrian','footway'].includes(road)?10:9)
    for(let m=n;m<kind.length;m++)pos[m*3+1]+=elev(pos[m*3],pos[m*3+2])
   }
  }
 }
 source=4
 bridgeGeometry(map,{v,indices,kind})
 approachGeometry(map,{v,indices,kind})
 source=0
 const [a,b,c,d]=map.plan.transform,at=([u,v])=>[u*a-v*b+c,u*b+v*a+d]
 // Plan classes are a schematic map layer. Podium geometry is built separately.
 fill(site.outline.map(at),.33,16)
 for(const [u,v,r] of map.plan.beds)fill([[u,v],[r,v],[r,v+2],[u,v+2]].map(at),.53,8)
 source=2
 for(const [,p] of map.context)print(p,13)
 avenue(map.plan.transform,{fill,prism})
 buildGardens(map.plan.transform,{fill,prism})
 const targets=new Map()
 function buildTower(p,h,index,x,z){
  targets.set(kind.length,index)
  const scale=s=>p.map(([u,v])=>[x+(u-x)*s,z+(v-z)*s])
  // Select the horizontal texture coordinate along each major facade.
  function surface(bottom,top,lo,hi,start,end){
   const p=bottom
   for(let j=0;j<p.length;j++){
    const m=(j+1)%p.length,[u,v]=p[j],[q,r]=p[m]
    const sign=(q-u)*(r-v)>0?1:-1
    const proj=([px,pz])=>px+sign*pz
    const values=p.map(proj),min=Math.min(...values),span=Math.max(...values)-min
    const U=i=>(values[i]-min)/span
    const n=kind.length,k=20+index
    vtx(bottom[j],lo,U(j),start,k);vtx(bottom[m],lo,U(m),start,k)
    vtx(top[m],hi,U(m),end,k);vtx(top[j],hi,U(j),end,k)
    indices.push(n,n+1,n+2,n,n+2,n+3)
   }
  }
  const vtx=v
  const create=[tcmb,ziraat,ziraat,halk,halkB,vakif,vakif][index]
  // The short tower is inset from its square plinth. Its top and waist
  // use the tower footprint. The bottom meets the mapped outer perimeter.
  const plinth=index===6?map.blocks.find(([id])=>id===922036227)[2]:p
  create({p,h,index,x,z,scale,plinth,transform:map.plan.transform,cameras},{prism,ring,fill,surface,quad,pos,v,indices,kind})
 }
 for(const [id,h,p] of map.blocks){
  if(id===1303755060)continue // The mosque includes its mapped courtyard.
  const index=map.towers.findIndex(t=>t.osm===id)
  if(index>=0){
   source=1
   const t=map.towers[index]
   buildTower(t.envelope??p,t.h,index,t.x,t.z)
   if(index===0){
    source=3
    podium(map.plan.transform,cameras.north,{prism})
   }else if(index===3||index===4){
    source=3
    halkPodium(map,index,cameras,{prism,quad,fill})
   }else if(index===5||index===6){
    source=3
    vakifPodium(index,map.plan.transform,cameras,{prism,quad,fill})
   }else if(index===1||index===2){
    source=3
    ziraatPodium(map.plan.transform,cameras.west,index,{prism,quad,fill})
   }
   targets.set(kind.length,-1)
  }else if(h>0){
   source=1
   const ys=p.map(pt=>elev(...pt))
   const level=ys.reduce((a,b)=>a+b,0)/ys.length
   const extra=map.buildings.get(id)
   if(extra)skylineBuilding(extra,p,level,Math.min(...ys)-.5,{prism,quad,fill})
   else prism(p,Math.min(...ys)-.5,level+h,0)
  }else{
   source=2
   print(p,13,.44)
  }
 }
 source=3
 const offices=westBlocks(map.plan.transform,cameras,{prism,fill},i=>targets.set(kind.length,map.towers.length+i))
 targets.set(kind.length,map.towers.length+offices.length)
 offices.push(mosque(map,{prism,v,kind,indices}))
 const first=map.towers.length+offices.length
 offices.push(...northBlocks(map,cameras,{prism,quad,fill},i=>targets.set(kind.length,first+i)))
 targets.set(kind.length,map.towers.length+offices.length)
 offices.push(eastWing(map,cameras,{prism,quad,fill}))
 const tower=new Uint8Array(kind.length)
 let current=0
 for(let i=0;i<kind.length;i++){
  if(targets.has(i))current=targets.get(i)+1
  tower[i]=current
 }
 return {pos,uv,kind,indices,evidence,tower,offices}
}
