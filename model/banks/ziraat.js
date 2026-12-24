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
 for(let j=1;j<rings.length;j++){
  const a=rings[j-1],b=rings[j]
  surface(a.points,b.points,a.y,b.y,a.y/crease,b.y/crease)
 }
 // Render narrow fascia strips at the photographed joints. Work in
 // image fractions, correcting for the changing apparent band pitch.
 const rows=tall?
  [154,171,190,211,232,253,275,296,318,340,362,385,407,431,454,477,501,525,550,574,600,625,651,677,704,731,758,786,814,843,872,902,933,964,996,1028,1061,1095,1129,1164,1199]:
  [483,500,518,537,557,577,597,617,637,658,679,701,723,745,767,789,812,835,858,882,906,930,955,980,1005,1031,1057,1083,1110,1137,1164,1192]
 const pitch=Math.sqrt((rows.at(-1)-rows.at(-5))/(rows[5]-rows[1]))
 const edge=row=>{
  const t=(row-rows[0])/(rows.at(-1)-rows[0])
  return base+(crease-base)*(1-t)/(1+(pitch-1)*t)
 }
 for(const row of rows){
  const y=edge(row)
  const j=rings.findIndex((r,i)=>i>0&&r.y>=y-1e-6)
  if(j<1)throw Error("Ziraat joint outside tower profile")
  const a=rings[j-1],b=rings[j]
  const points=a.points.map(([u,w],i)=>{
   const t=(y-a.y)/(b.y-a.y)
   return [x+(u-x+(b.points[i][0]-u)*t)*1.009,z+(w-z+(b.points[i][1]-w)*t)*1.009]
  })
  points.forEach((A,i)=>{
   const B=points[(i+1)%points.length]
   quad(A,B,B,A,edge(row+3),y,2)
  })
 }
 const roof=rings.at(-1).points
 const extent=Math.max(...roof.map(([u,w])=>Math.abs((u-x)-(w-z))))
 const tip=([u,w])=>crease+(h-crease)*Math.abs((u-x)-(w-z))/extent
 // The crown is glazed below a narrow continuous cap. Derive the
 // vertical fascia depth from the visible band in the western view.
 const eavePt=roof[9],row=tall?139:168
 const cap=elevation(cameras.west,eavePt,row)-elevation(cameras.west,eavePt,row+(tall?6:5))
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
