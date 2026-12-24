import * as T from 'three'
export function compile(map,site){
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
 for(const [w,road,p] of map.roads){
  for(let i=1;i<p.length;i++){
   const [ax,az]=p[i-1],[bx,bz]=p[i],dx=bx-ax,dz=bz-az,l=hypot(dx,dz)
   if(!l)continue
   const count=Math.ceil(l/10)
   for(let j=0;j<count;j++){
    const a=[ax+dx*j/count,az+dz*j/count],b=[ax+dx*(j+1)/count,az+dz*(j+1)/count],n=kind.length
    line(a,b,w||1,.25,['path','pedestrian','footway'].includes(road)?10:9)
    for(let m=n;m<kind.length;m++)pos[m*3+1]+=elev(pos[m*3],pos[m*3+2])
   }
  }
 }
 const [a,b,c,d]=map.plan.transform,at=([u,v])=>[u*a-v*b+c,u*b+v*a+d]
 // Plan classes are a schematic map layer. No inferred podium heights.
 fill(site.outline.map(at),.33,16)
 for(const [u,v,r] of map.plan.beds)fill([[u,v],[r,v],[r,v+2],[u,v+2]].map(at),.53,8)
 source=2
 for(const [,p] of map.context)print(p,13)
 const targets=new Map()
 function buildTower(p,h,index,x,z){
  targets.set(kind.length,index)
  const scale=s=>p.map(([u,v])=>[x+(u-x)*s,z+(v-z)*s])
  // Select the horizontal texture coordinate along each major facade.
  function surface(bottom,top,lo,hi,start,end){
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
  if(index===0){
   // Relative break points digitised from the north view, y=103 (tip) to y=884 (foot).
   const H=y=>h*(884-y)/(884-103)
   surface(p,p,0,H(354),0,1)
   prism(scale(.96),H(354),H(283),14)
   prism(scale(1.015),H(283),H(276),6)
   prism(scale(.87),H(276),H(247),4)
   for(let j=0;j<15;j++){
    const s=.90-j*.056
    prism(scale(s),H(247-j*7.6),H(247-(j+1)*7.6),12,scale(s-.034),6)
   }
   prism(ring(x,z,1.2,1.2,8),H(133),h,6,ring(x,z,.18,.18,8))
  }else if(index===1||index===2){
   // The inner crease sits below the outer wings (IFC towers of Istanbul).
   const depth=h*(index===1?60/805:27/564)
   surface(p,p,0,h-depth,0,1)
   const extent=Math.max(...p.map(([u,v])=>Math.abs((u-x)-(v-z))))
   const tip=([u,v])=>h-depth+depth*Math.abs((u-x)-(v-z))/extent
   for(let i=0;i<p.length;i++){
    const A=p[i],B=p[(i+1)%p.length],n=kind.length
    quad(A,B,B,A,h-depth,h,5)
    pos[(n+2)*3+1]=tip(B);pos[(n+3)*3+1]=tip(A)
    v(A,tip(A),0,0,6);v(B,tip(B),1,0,6);v([x,z],h-depth,0,1,6);indices.push(n+4,n+5,n+6)
   }
  }else if(index===3||index===4){
   const cap=index===3?h*30/680:h*19/425
   surface(p,p,0,h-cap,0,1)
   prism(p,h-cap,h,5)
  }else{
   // Eight-point plan described by IFC. Width ratios from the two photographed outlines.
   const [rx,rz]=[0,1].map(k=>(Math.max(...p.map(a=>a[k]))-Math.min(...p.map(a=>a[k])))/2)
   const levels=index===5?[[0,1],[.26,.74],[.53,.63],[.75,.69],[1,.80]]:[[0,1],[.25,.76],[.52,.69],[.75,.73],[1,.84]]
   const section=s=>Array.from({length:16},(_,j)=>{
    const angle=j*PI/8,r=s*(j%2?.9:1)
    return [x+cos(angle)*rx*r,z+sin(angle)*rz*r]
   })
   p=section(1)
   for(let i=1;i<levels.length;i++){
    const [t,r]=levels[i-1],[T,R]=levels[i]
    surface(section(r),section(R),h*t,h*T,t,T)
   }
   fill(section(levels.at(-1)[1]),h,6)
  }
 }
 for(const [id,h,p] of map.blocks){
  const index=map.towers.findIndex(t=>t.osm===id)
  if(index>=0){
   source=1
   const t=map.towers[index]
   buildTower(p,t.h,index,t.x,t.z)
   targets.set(kind.length,-1)
  }else if(h>0){
   source=1
   const ys=p.map(pt=>elev(...pt))
   prism(p,Math.min(...ys)-.5,ys.reduce((a,b)=>a+b,0)/ys.length+h,0)
  }else{
   source=2
   print(p,13,.44)
  }
 }
 const tower=new Uint8Array(kind.length)
 let current=0
 for(let i=0;i<kind.length;i++){
  if(targets.has(i))current=targets.get(i)+1
  tower[i]=current
 }
 return {pos,uv,kind,indices,evidence,tower}
}
