// Index rendered triangles by 25 m tile. Viewers stay on drawn ground and
// cannot cross a facade or a mapped footprint even if its height is unknown.
export function ground(geo){
 const {position:p,_kind:k}=geo.attributes,idx=geo.index.array
 const cells=new Map(),tile=x=>Math.floor(x/25),key=(x,z)=>x*4096+z
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2],kind=k.getX(a)
  // A ray from the plaza must not snap to an overhead deck or hit its
  // display rim. Navigation remains on the terrain under the crossing.
  if(kind>=38&&kind<=42)continue
  const floor=[7,8,9,10,16,17,43,44,47].includes(kind)
  if(!floor&&kind!==13&&Math.min(p.getY(a),p.getY(b),p.getY(c))>130)continue
  const x=p.getX(a),z=p.getZ(a),u=p.getX(b),v=p.getZ(b),r=p.getX(c),s=p.getZ(c)
  for(let j=tile(Math.min(x,u,r)-.6);j<=tile(Math.max(x,u,r)+.6);j++)
   for(let l=tile(Math.min(z,v,s)-.6);l<=tile(Math.max(z,v,s)+.6);l++){
    const id=key(j,l)
    if(!cells.has(id))cells.set(id,{ground:[],walls:[]})
    cells.get(id)[floor?'ground':'walls'].push(i)
   }
 }
 function inside(i,x,z){
  const a=idx[i],b=idx[i+1],c=idx[i+2]
  const u=p.getX(a),v=p.getZ(a),dx=p.getX(b)-u,dz=p.getZ(b)-v,ex=p.getX(c)-u,ez=p.getZ(c)-v
  const det=dx*ez-dz*ex
  if(Math.abs(det)<1e-8)return -Infinity
  const w=((x-u)*ez-(z-v)*ex)/det,t=((z-v)*dx-(x-u)*dz)/det
  if(w< -1e-6||t< -1e-6||w+t>1.000001)return -Infinity
  return (1-w-t)*p.getY(a)+w*p.getY(b)+t*p.getY(c)
 }
 return (x,z)=>{
  const bucket=cells.get(key(tile(x),tile(z)))
  if(!bucket)return null
  let y=-Infinity
  for(const i of bucket.ground)y=Math.max(y,inside(i,x,z))
  if(!Number.isFinite(y))return null
  for(const i of bucket.walls){
   if([13,45].includes(k.getX(idx[i]))&&inside(i,x,z)>-Infinity)return null
   if(Math.min(p.getY(idx[i]),p.getY(idx[i+1]),p.getY(idx[i+2]))>y+1.9)continue
   for(let j=0;j<3;j++){
    const a=idx[i+j],b=idx[i+(j+1)%3],u=p.getX(a),v=p.getZ(a),dx=p.getX(b)-u,dz=p.getZ(b)-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
    if((x-u-t*dx)**2+(z-v-t*dz)**2<.25)return null
   }
  }
  return y
 }
}
