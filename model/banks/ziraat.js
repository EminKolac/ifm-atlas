import bands from './ziraat-joints.json' with {type:'json'}
import {areas} from './ziraat-areas.js'
import {elevation} from './tcmb.js'

// Construction area changes constrain the relative envelope, not the
// cadastral shape. An internal void is not an exterior setback.
export function profile(index){
 const values=areas.map(row=>row[index-1]).filter(v=>v!=null)
 const peak=Math.max(...values)
 return values.map((value,i)=>{
  const floor=i+9
  if((index===1&&floor===29)||(index===2&&floor===25))return null
  return {floor,value,ratio:Math.sqrt(value/peak)}
 }).filter(Boolean)
}

export function ziraat({p,h,index,x,z,cameras,scale},g){
 const {surface,quad,pos,v,indices,kind}=g
 const tall=index===1
 // West image: the inner roof folds and the visible common roofline.
 // Floor labels parameterise the section sequence. Absolute storey levels
 // between those two controls are not measured.
 const crease=elevation(cameras.west,p[27],tall?160:180)
 const base=elevation(cameras.west,[-60,-30],356)
 const sections=profile(index)
 const last=sections.at(-1).floor
 const level=floor=>base+(crease-base)*(floor-9)/(last-9)
 const rings=sections.map(({floor,ratio})=>({y:level(floor),points:scale(ratio)}))
 rings.unshift({y:0,points:rings[0].points})
 const roof=rings.at(-1).points
 const extent=Math.max(...roof.map(([u,w])=>Math.abs((u-x)-(w-z))))
 const tip=([u,w])=>crease+(h-crease)*Math.abs((u-x)-(w-z))/extent
 // First horizontal joint below the cap, located by the same ray
 // as the highest band. The section has no horizontal scale change here.
 const {levels,first}=bands[index-1]
 const half=.32
 const cap=tip(first)-levels[0]-half
 if(!(cap>0))throw Error('Invalid Ziraat roof cap')
 // ikiz.jpg, centre rows of the paired horizontal edges. Only the
 // straight middle of each photo strip is used to avoid the curved ends.
 const rows=tall?
  [154,171,191,212,233,254,275,297,319,341,363,385,408,431,454,478,502,526,550,575,600,625,651,677,704,731,758,786,814,843,872,902,933,964,996,1028,1061,1094,1128,1163,1199,1235,1272,1310,1349,1389,1430]:
  [483,499,518,538,557,577,597,618,638,659,680,701,723,744,767,789,811,834,857,881,904,929,953,979,1003,1029,1055,1082,1109,1136,1164,1192]
 if(levels.length!==rows.length)throw Error('Missing Ziraat band')
 const tex=y=>{
  const j=levels.findIndex(h=>h<=y)
  if(j<0){
   // The final wall segment extends to the plaza. Carry the texture
   // to the last photographed joint only. Negative UV selects plain glass.
   const lower=levels.at(-1)
   if(base>lower)return (y-lower)/(base-lower)*tex(base)
   return (y-lower)/lower
  }
  if(!j)return 1
  const q=(y-levels[j])/(levels[j-1]-levels[j])
  return (rows.at(-1)-rows[j]+q*(rows[j]-rows[j-1]))/(rows.at(-1)-rows[0])
 }
 // Emphasize the exposed rounded return and two notches. These are
 // display widths and offsets, not field measurements of the profiles.
 function mullion(ring,i){
  const A=ring[i],B=ring[(i+1)%ring.length]
  const length=Math.hypot(B[0]-A[0],B[1]-A[1])
  return [0,.10].map(w=>A.map((v,k)=>{
   const origin=k===0?x:z
   return origin+(v-origin)*(i===9?1.004:1.007)+(B[k]-v)*w/length
  }))
 }
 for(let j=1;j<rings.length;j++){
  const a=rings[j-1],b=rings[j]
  surface(a.points,b.points,a.y,b.y,tex(a.y),tex(b.y))
  for(const i of [8,9,13,28]){
   const [A,B]=mullion(a.points,i),[C,D]=mullion(b.points,i)
   quad(A,B,D,C,a.y,b.y,3)
  }
 }
 // Horizontal reveals, with elevations from rays through ziraat.jpg.
 // Trim them at the two sloping roof folds, never above the glass.
 for(const y of levels){
  const j=rings.findIndex((r,i)=>i>0&&r.y>=y)
  const a=j<0?rings.at(-1):rings[j-1],b=j<0?a:rings[j]
  const t=j<0?0:(y-a.y)/(b.y-a.y)
  const points=a.points.map(([u,w],i)=>[
   x+(u-x+(b.points[i][0]-u)*t)*1.004,z+(w-z+(b.points[i][1]-w)*t)*1.004])
  for(let i=0;i<points.length;i++){
   const m=(i+1)%points.length
   const A=points[i],B=points[m]
   const cut=j=>Math.max(crease,tip(roof[j])-cap)
   const lo=y-half,hi=y+half
   const left=cut(i),right=cut(m)
   if(Math.max(left,right)<=lo)continue
   if(Math.min(left,right)>=hi){
    quad(A,B,B,A,lo,hi,2)
    continue
   }
   // Clip the strip against the sloping cut. A strip crossing both
   // boundaries needs a horizontal run before the triangular end.
   const n=kind.length
   const corners=[[0,lo],[1,lo],[1,hi],[0,hi]]
   const gap=([t,h])=>(t?right:left)-h
   function emit(t,h){
    v(A.map((a,k)=>a+t*(B[k]-a)),h,t,(h-lo)/(hi-lo),2)
   }
   for(let m=0;m<4;m++){
    const a=corners[m],b=corners[(m+1)%4]
    const da=gap(a),db=gap(b)
    if(da>=0)emit(...a)
    if(da*db<0)emit(...a.map((u,k)=>u+(b[k]-u)*da/(da-db)))
   }
   for(let q=n+2;q<kind.length;q++)indices.push(n,q-1,q)
  }
 }
 let distance=0
 for(let i=0;i<roof.length;i++){
  const A=roof[i],B=roof[(i+1)%roof.length],n=kind.length
  const length=Math.hypot(A[0]-B[0],A[1]-B[1])
  const lower=pt=>Math.max(crease,tip(pt)-cap)
  quad(A,B,B,A,crease,h,19,length,1,distance)
  pos[(n+2)*3+1]=lower(B);pos[(n+3)*3+1]=lower(A)
  quad(A,B,B,A,crease,h,6)
  pos[(n+4)*3+1]=lower(A);pos[(n+5)*3+1]=lower(B)
  pos[(n+6)*3+1]=tip(B);pos[(n+7)*3+1]=tip(A)
  distance+=length
  v(A,tip(A),0,0,6);v(B,tip(B),1,0,6);v([x,z],crease,0,1,6)
  indices.push(n+8,n+9,n+10)
 }
}
