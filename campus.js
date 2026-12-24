// The control frame is the SP Architects 1920 × 1014 master plan.
// Offsets and floor counts are visual interpretations of the photo set.
export function campus(plan,{fill,prism,ring,line,building}){
 const [a,b,c,d]=plan.transform
 const at=([u,v])=>[u*a-v*b+c,u*b+v*a+d]
 const path=pts=>pts.map(at)
 const outline=path(plan.outline)
 prism(outline,-8,0,5,outline,16)
 for(const [u,v,r] of plan.beds){
  const patch=path([[u,v],[r,v],[r,v+2],[u,v+2]])
  fill(patch,.32,8)
 }
 // Surveyed drawing axes. Keep the open walkway between the two rows of shops.
 const axis=[[605,305],[731,394],[839,506],[960,625],[1063,731]]
 for(let i=1;i<axis.length;i++){
  line(at(axis[i-1]),at(axis[i]),12,.22,16)
  line(at(axis[i-1]),at(axis[i]),2,.26,10)
 }
 for(const [u,v,x,y,w] of [[850,530,887,567,3],[906,575,945,614,3],[647,362,715,362,2],[1078,741,1103,766,3]]){
  line(at([u,v]),at([x,y]),w,.45,17)
 }
 // Southwest entrances, raised pedestrian walk and boundary piers.
 const edge=path([[741,552],[808,619],[874,684],[914,724]])
 for(let i=1;i<edge.length;i++){
  const p=edge[i-1],q=edge[i]
  line(p,q,7,.6,10)
  const count=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/4)
  for(let j=0;j<count;j++){
   const x=p[0]+(q[0]-p[0])*j/count,z=p[1]+(q[1]-p[1])*j/count
   prism(ring(x-2,z+2,.55,.55),0,1.8,6)
  }
 }
 // Individual roof envelopes read from the drawing. Heights approximated using visible floors.
 const blocks=[
 [71,[[614,403],[671,403],[671,443],[630,443],[614,428]]],
 [71,[[689,404],[729,404],[729,443],[689,443]]],
 [84,[[618,304],[689,304],[689,339],[635,339],[618,322]]],
 [99,[[711,303],[760,303],[760,338],[711,338]]],
 [57,[[760,303],[785,303],[785,338],[760,338]]],
 [89,[[738,351],[790,351],[790,387],[758,407],[738,385]]],
 [56,[[617,345],[689,345],[689,362],[617,362]]],
 [52,[[654,235],[751,235],[751,267],[654,267]]],
 [65,[[888,411],[911,391],[947,424],[924,446]]],
 [96,[[1021,609],[1054,578],[1085,607],[1054,638]]],
 [63,[[1054,676],[1098,632],[1113,646],[1069,691]]],
 [25,[[921,716],[947,690],[972,715],[947,741]]],
 [79,[[980,751],[1060,751],[1060,772],[980,772]]],
 [64,[[1000,798],[1108,798],[1108,820],[1025,820],[1000,809]]],
 [46,[[1073,719],[1106,686],[1131,702],[1173,702],[1166,725],[1090,725]]],
 [34,[[1161,740],[1182,713],[1254,747],[1242,784],[1183,801],[1174,773],[1160,772]]]
 ]
 for(const [h,pts] of blocks){
  const p=path(pts)
  const center=[0,1].map(i=>p.reduce((s,v)=>s+v[i]/p.length,0))
  const inset=s=>p.map(([x,z])=>[center[0]+(x-center[0])*s,center[1]+(z-center[1])*s])
  prism(p,-1,23,11)
  prism(inset(1.025),22,23,5)
  prism(inset(.94),23,h,15)
  // Perimeter stone piers and continuous, projecting sill bands.
  for(let j=0;j<p.length;j++){
   const [x,z]=p[j],[u,v]=p[(j+1)%p.length]
   let n=Math.ceil(Math.hypot(u-x,v-z)/4.1)
   for(let k=0;k<n;k++){
    const t=k/n,px=x+(u-x)*t,pz=z+(v-z)*t
    prism(ring(px,pz,.72,.72),0,23,5)
   }
  }
  for(let y=28;y<h;y+=8.4)prism(inset(.96),y,y+.42,5,inset(.96),0)
  prism(p,h,h+1,5)
  prism(inset(.72),h+1,h+3,6)
 }
 // Street-level retail on both sides of the pedestrian spine.
 for(const [u,v,n] of [[852,549,5],[879,519,5]]){
  for(let i=0;i<n;i++){
   const x=u+19*i,y=v+19*i
   const p=path([[x,y],[x+16,y+16],[x+5,y+27],[x-11,y+11]])
   prism(p,0,10,11);prism(p,10,10.6,5)
  }
 }
 // Glazed central court between the Ziraat wings.
 const atrium=path([[792,548],[822,521],[850,553],[823,580]])
 prism(atrium,0,40,14)
 for(let i=0;i<4;i++){
  const a=atrium[i],b=atrium[(i+1)%4]
  for(let j=0;j<12;j++)prism(ring(a[0]+(b[0]-a[0])*j/12,a[1]+(b[1]-a[1])*j/12,.34,.34),0,40,5)
 }
 // Rounded Ziraat auditorium visible between the two glass wings.
 const bowl=ring(-62,-34,18,32,32,.67)
 prism(bowl,0,8,14);prism(bowl,8,36,15);prism(bowl,36,37,5)
 for(const [x,z] of bowl)prism(ring(x,z,.58,.58),8,36,5)
 // Square planters seen in the two rectangular gardens by the Ziraat podium.
 for(const [u,v] of [[749,514],[756,521],[763,528],[742,521],[749,528],[756,535],[818,631],[824,637],[830,643],[812,637],[818,643],[824,649]]){
  const [x,z]=at([u,v])
  prism(ring(x,z,2.5,2.5),0,.9,5)
  prism(ring(x,z,2.25,2.25),.9,1.55,8,ring(x,z,1.85,1.85),8)
 }
}
