import {detail} from './details.js'
import {elevation} from './tcmb.js'

// SP Architects plan, 3x, crop origin (2510,1220) in the enlarged image.
// Rows: tip, eave, stone cornice, entrance lintel in north.jpg.
// Null = occluded. No transfer of storey heights from a neighbouring block.
export const pavilions=[
 {name:'east',center:[474,263],outline:[[465,219],[483,219],[520,254],[520,271],[483,308],[466,308],[429,271],[429,254]],rows:[665,740,769,849]},
 {name:'north',center:[347,136],outline:[[338,93],[356,93],[390,127],[390,144],[355,179],[338,179],[304,144],[304,128]],rows:[684,757,782,853]},
 {name:'south',center:[345,389],outline:[[336,345],[354,345],[389,380],[389,397],[354,432],[337,432],[302,397],[302,380]],rows:[690,762,785,null]}
]
export function projectPlan([a,b,c,d],[i,j]){
 const u=(2510+i)/3,v=(1220+j)/3
 return [a*u-b*v+c,b*u+a*v+d]
}
export function podium(transform,north,g){
 const at=point=>projectPlan(transform,point)
 const {prism}=g
 for(const {center,outline,rows} of pavilions){
  const pt=at(center)
  const [tip,eave,ledge,lintel]=rows.map(row=>row==null?null:elevation(north,pt,row))
  const scaled=s=>outline.map(q=>at(q).map((v,k)=>pt[k]+(v-pt[k])*s))
  const base=scaled(1)
  prism(base,0,ledge,4)
  const {walls,belt}=detail(base,g)
  // Long faces show five deep openings on the east pavilion. Render
  // the short bevels in limestone and carry the same rhythm around.
  walls.forEach((w,i)=>{
   if(i%2===0)w.bar(0,1,0,ledge,1)
   else for(const px of [426,447,468,489,510,531]){
    const t=(px-426)/105
    w.bar(Math.max(0,t-.04),Math.min(1,t+.04),0,ledge,1)
   }
  })
  belt(ledge-.65,ledge,1,.48)
  if(lintel)belt(lintel-.6,lintel,1)
  // Relative widths digitised at the glazing and the stepped eaves.
  const glass=scaled(251/352)
  prism(glass,ledge,eave,4)
  for(const wall of detail(glass,g).walls){
   for(let j=0;j<5;j++)wall.bar(j/5,j/5+.045,ledge,eave,1,.15)
  }
  // East pyramid, north view at 3x, origin (843,1950). Bands read
  // from the visible stepped silhouette. Relative profile only.
  const profile=[[270,251],[251,237],[232,222],[213,204],[194,184],[175,164],
   [156,145],[137,123],[118,104],[99,84],[80,65],[61,37],[45,4]]
  for(let j=1;j<profile.length;j++){
   const [y,w]=profile[j-1],[Y,W]=profile[j]
   const height=r=>eave+(tip-eave)*(270-r)/225
   prism(scaled(w/352),height(y),height(Y),12,scaled((W+(w-W)*.3)/352))
  }
 }
 // Only two visible links. The reverse side has no verified elevations.
 // The rear edges terminate inside the main shaft.
 for(const [line,row] of [
  [[[350,102],[508,260],[347,260]],799],
  [[[508,260],[345,423],[347,260]],781]
 ]){
  const poly=line.map(at)
  const mid=poly[0].map((v,i)=>(v+poly[1][i])/2)
  const h=elevation(north,mid,row)
  prism(poly,0,h,4)
  const {walls,belt}=detail(poly,g)
  belt(h-.7,h,1,.45)
  // The linking wings are substantially screened by the corner blocks.
  // Draw only the exposed outer front, not the seams inside the tower.
  const front=walls[0]
  for(let j=0;j<=28;j++)front.bar(j/28,j/28+.006,0,h,1)
 }
}
