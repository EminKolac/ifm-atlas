import {baseLevels} from './vakif-podium.js'
// SP Architects, sp3.jpg (1920 x 1014). Digitised at 4x from (865,575).
// Clockwise from the upper right tip. Include the recessed panel junctions.
// The source plan constrains shape and scale, not the as-built absolute position.
export const roofTraces=[
 [[517,415],[513,447],[517,481],[489,501],[469,527],[437,523],[405,527],[383,501],[357,481],[361,447],[357,415],[383,394],[405,367],[437,371],[469,367],[489,394]],
 [[709,222],[705,255],[709,288],[681,309],[661,335],[628,330],[596,335],[574,309],[548,288],[552,255],[548,222],[574,201],[596,175],[628,180],[661,175],[681,201]]
]
export function relativeRoof(index,[a,b],origin){
 const points=roofTraces[index-5]
 const mean=k=>points.reduce((sum,p)=>sum+p[k],0)/points.length
 const [u,v]=origin??[mean(0),mean(1)]
 return points.map(([i,j])=>[(a*(i-u)-b*(j-v))/4,(b*(i-u)+a*(j-v))/4])
}
// Visible horizontal joints in vakif.jpg, native 960 x 1280.
// Ignore occluded rows. These are photo fractions, not surveyed storey elevations.
export const joints=[
 [247,297,327,351,404,429,530,553,583,610,639,665,691,721,746,778,801,833,860,892,922,950,983,1014],
 [645,667,689,711,729,755,778,800,823,845,867,903,938,960,983,1007,1030]
]
// Convert an image row to a fraction of the visible facade. Use the
// vertical vanishing point, keeping both marked image endpoints fixed.
// Assumes a vertical reference line. The envelope itself is tapered.
export const braceRows=[[1168,873,595,334,89],[1177,900,625]]
export function fraction(index,row,{size,camera}){
 const [,,,,tilt,f,shift,roll,ratio=1]=camera
 const vanishing=size[1]/2+shift-f*ratio*Math.cos(roll)/Math.tan(tilt)
 const rows=braceRows[index-5],base=rows[0],top=rows.at(-1)
 return (base-row)/(base-top)*(top-vanishing)/(row-vanishing)
}
// OSM way 922036224 v3, local metres, rounded like the other site features.
// Use its area centroid only to guide the waist, not as a surveyed section.
const inner=[[137.3,135.3],[137.4,110.5],[144.6,99.3],[169.3,98.6],[181,107],[184.8,115.7],[170.6,145.5],[158.6,148.3]]
const weights=inner.map(([a,b],i)=>{
 const [c,d]=inner[(i+1)%inner.length]
 return a*d-b*c
})
const waist=[0,1].map(k=>inner.reduce((sum,p,i)=>
 sum+weights[i]*(p[k]+inner[(i+1)%inner.length][k]),0)/(3*weights.reduce((a,b)=>a+b)))
export function vakif({p,h,index,x,z,plinth,transform,cameras},g){
 const {fill,surface,quad}=g
 const base=baseLevels(index,transform,cameras)[0]/h
 // Match the five roof landmarks in the 2024 and 2025 photographs.
 // The middle of the traced crop is the origin used by vakif-camera.py.
 const crown=index===5?relativeRoof(index,transform,[437,447]).map(([u,v])=>{
  const {center:[cx,cz],scale,radians:a}=cameras.vakifCrown
  return [cx+scale*(u*Math.cos(a)-v*Math.sin(a)),cz+scale*(v*Math.cos(a)+u*Math.sin(a))]
 }):null
 const roof=index===6?relativeRoof(index,transform):null
 // The plan fixes the centre and all lengths. Only the orientation of
 // the top ring is fitted. Translate the vertices above the shoulder
 // linearly, including their attached strips and diagonal members.
 const shortOffsets=roof&&roof.map(([u,v])=>{
  const a=cameras.shortCrown.radians
  return [u*(Math.cos(a)-1)-v*Math.sin(a),v*(Math.cos(a)-1)+u*Math.sin(a)]
 })
 const [rx,rz]=[0,1].map(k=>(Math.max(...p.map(a=>a[k]))-Math.min(...p.map(a=>a[k])))/2)
 // Sample the four mapped extremities rather than scaling the star to
 // the most distant western corner of the offset plinth.
 const diamond=roof&&[0,1,0,1].map((axis,i)=>plinth.reduce((a,b)=>(i<2?a[axis]>b[axis]:a[axis]<b[axis])?a:b))
 const foot=roof&&roof.map((_,i)=>{
  const j=(i+15)%16,a=diamond[j>>2],b=diamond[((j>>2)+1)%4]
  return a.map((q,k)=>q+(b[k]-q)*(j%4)/4)
 })
 const levels=index===5?[[0,1],[.26,.84],[.53,.63],[.75,.69],[1,.80]]:[[0,1/.84],[.25,1/.84],[.52,.69/.84],[.75,.73/.84],[1,1]]
 const section=(s,t)=>index===5?Array.from({length:16},(_,j)=>{
  const angle=j*Math.PI/8,r=s*(j%2?.9:1)
  const w=Math.min(t/.53,(1-t)/.47)
  const original=[x+(waist[0]-x)*w+Math.cos(angle)*rx*r,z+(waist[1]-z)*w+Math.sin(angle)*rz*r]
  if(t<=.75)return original
  // Connect the old shoulder to the traced plan shape with straight
  // edges. Keep the same offsets on the glass, joints and diagonals.
  const tip=crown[(j+1)%16]
  const radius=.80*(j%2?.9:1)
  const dx=tip[0]-(x+Math.cos(angle)*rx*radius)
  const dz=tip[1]-(z+Math.sin(angle)*rz*radius)
  const blend=(t-.75)/.25
  return [original[0]+blend*dx,original[1]+blend*dz]
 }):roof.map(([u,v],i)=>{
  const blend=Math.min(1,t/.25)
  const rise=Math.max(0,(t-.75)/.25)
  const [du,dv]=shortOffsets[i]
  return [x+u*s+rise*du,z+v*s+rise*dv].map((q,j)=>q*blend+foot[i][j]*(1-blend))
 })

 for(let i=1;i<levels.length;i++){
  const [t,r]=levels[i-1],[T,R]=levels[i]
  const start=Math.max(t,base)
  if(T>start)surface(section(r+(R-r)*(start-t)/(T-t),start),section(R,T),h*start,h*T,start,T)
 }
 // Lower projecting folds of the short tower, from podium to waist.
 // Ribbon relief and stroke width are display parameters.
 if(index===6)for(let l=1;l<=2;l++){
  const [a,A]=levels[l-1],[b,B]=levels[l]
  const t=Math.max(a,base)
  const bottom=section(A+(B-A)*(t-a)/(b-a)+.007,t),top=section(B+.007,b)
  for(let j=0;j<16;j+=2){
   const side=(ring,k)=>ring[j].map((e,i)=>e+.012*(ring[(j+k+16)%16][i]-e))
   quad(side(bottom,-1),side(bottom,1),side(top,1),side(top,-1),h*t,h*b,2)
  }
 }
 // vakif.jpg and dogu.jpg. Diagonal members follow each changing
 // profile. Split at profile breaks so ribbons stay on the glass.
 // The observed bottom row is the podium joint, not zero elevation.
 // Correct pitch within the visible section using the full-frame vanishing point.
 const rows=braceRows[index-5]
 const heightAt=row=>base+(1-base)*fraction(index,row,cameras.facadeViews.vakif)
 const marks=rows.map(heightAt)
 for(let n=1;n<marks.length;n++){
  const lo=marks[n-1],hi=marks[n]
  for(let l=1;l<levels.length;l++){
   const [a,A]=levels[l-1],[b,B]=levels[l]
   const t=Math.max(base,lo,a),u=Math.min(hi,b)
   if(t>=u)continue
   const edge=y=>section(A+(B-A)*(y-a)/(b-a)+.007,y)
   const divisions=Math.ceil((u-t)*16)
   for(let step=0;step<divisions;step++){
    const y0=t+(u-t)*step/divisions,y1=t+(u-t)*(step+1)/divisions
    const bottom=edge(y0),top=edge(y1)
    for(let j=0;j<16;j++){
     const mix=(polygon,f)=>polygon[j].map((v,i)=>v+(polygon[(j+1)%16][i]-v)*f)
     for(const sign of [1,-1]){
      const at=y=>.5+sign*((y-lo)/(hi-lo)-.5)
      const strip=(polygon,y,d)=>mix(polygon,Math.max(0,Math.min(1,at(y)+d)))
      quad(strip(bottom,y0,-.012),strip(bottom,y0,.012),strip(top,y1,.012),strip(top,y1,-.012),y0*h,y1*h,3)
     }
    }
   }
  }
 }
 // Follow the interpolated envelope rather than placing flat rectangular
 // strips across the recessed corners. Thickness and relief are for display.
 for(const row of joints[index-5]){
  const t=heightAt(row)
  if(t<=base)continue
  const l=levels.findIndex(([y])=>y>=t)
  const [a,A]=levels[l-1],[b,B]=levels[l]
  const at=y=>section(A+(B-A)*(y-a)/(b-a)+.003,y)
  const lo=t-.06/h,hi=t+.06/h,bottom=at(lo),top=at(hi)
  for(let j=0;j<16;j++){
   const k=(j+1)%16
   quad(bottom[j],bottom[k],top[k],top[j],lo*h,hi*h,2)
  }
 }
 fill(section(levels.at(-1)[1],1),h,6)

}
