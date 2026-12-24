// Fractions are image-space annotations. Depth of relief is a display
// convention, never exported as a measured architectural dimension.
export function detail(p,{prism}){
 const area=p.reduce((sum,[x,z],i)=>sum+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)
 const walls=p.map(([x,z],i)=>{
  const [X,Z]=p[(i+1)%p.length],dx=X-x,dz=Z-z,length=Math.hypot(dx,dz)
  const q=Math.sign(area)/length
  const pt=(u,d)=>[x+dx*u+dz*q*d,z+dz*u-dx*q*d]
  return {length,bar(u,v,y,h,k,depth=.28){
   if(v<=u||h<=y||!length)return
   const points=[pt(u,-.02),pt(v,-.02),pt(v,depth),pt(u,depth)]
   prism(points,y,h,k,points,k)
  }}
 })
 function belt(lo,hi,material,depth){
  for(const wall of walls)wall.bar(0,1,lo,hi,material,depth)
 }
 return {walls,belt}
}
