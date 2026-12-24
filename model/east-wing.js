import {detail} from './banks/details.js'
import {PerspectiveCamera} from 'three'
import {alignPhoto} from '../photo-camera.js'

// SP Architects, SitePlan 1920 × 1014. Enlarged 365 × 228 crop at
// (927,598), displayed 1050 px wide. Trace the southern canopy only.
const trace=[[163,490],[163,455],[185,455],[185,430],[352,430],[352,490]]
const osm=1238012473
const mean=(a,b)=>(a+b)/2

// Solve for elevation on a fixed vertical in the original camera,
// including optical roll and principal point shift.
function level(view,[x,z],row){
 const camera=new PerspectiveCamera()
 alignPhoto(camera,view)
 const m=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements
 const y=1-2*row/view.size[1]
 return (y*(m[3]*x+m[11]*z+m[15])-m[1]*x-m[9]*z-m[13])/(m[5]-y*m[7])
}

export function eastWing(map,cameras,g){
 const [a,b,c,d]=map.plan.transform
 const at=([i,j])=>{
  const u=927+i*365/1050,v=598+j*365/1050
  return [u*a-v*b+c,u*b+v*a+d]
 }
 const cap=trace.map(at)
 // The visible left tip of the parapet projects beyond the glazing
 // by about 7 of 56 pixels in dogu.jpg. Use the same inset on returns.
 const lip=(490-455)*7/56
 const inset=(n)=>trace.map(([u,v],i)=>at([u+(i<4?n:-n),v+([0,5].includes(i)?-n:n)]))
 const wall=inset(lip)
 const atRows=(q,r,s)=>mean(level(cameras.dogu,q,r),level(cameras.vakif,q,s))
 const h=atRows(cap[0],461,439),soffit=atRows(cap[0],471,450)
 // The six divisions below the roof are visible groups, not a floor count.
 const rows=[[519,509],[585,593],[646,669],[710,748],[775,832],[843,920],[913,1015]]
 const levels=rows.map(([u,v])=>atRows(wall[0],u,v))
 const head=levels[0],sill=levels.at(-1)
 const deck=atRows(wall[0],950,1045)
 const edge=atRows(wall[0],930,1026)
 const band=atRows(wall[0],1032,1143)
 const foot=level(cameras.vakif,wall[0],1189)
 const p=map.blocks.find(row=>row[0]===osm)[2]
 // OSM includes a second angled return. The photographed wing ends
 // where the long wall meets the inside of that return.
 const z=p[11][1]
 const end=[p[4][0]+(p[5][0]-p[4][0])*(z-p[4][1])/(p[5][1]-p[4][1]),z]
 const envelope=[...p.slice(0,5),end,p[11]]
 const bottom=Math.min(0,...envelope.map(q=>map.elevation(...q)))-.5
 const {prism,fill,quad}=g
 prism(envelope,bottom,foot,11)
 // The upper two stone courses follow the glazed wing. The lower
 // building footprint continues to the mapped edge below them.
 fill(cap,foot,3)
 for(let i=1;i<5;i++)quad(cap[i],cap[i+1],cap[i+1],cap[i],foot,deck,2)
 fill(cap,deck,1)
 const base=detail(cap,g)
 base.belt(band-.58,band+.58,1,.49)
 base.belt(deck-.65,deck,1,.65)
 base.belt(foot,foot+.6,1,.46)
 // Stone piers: x=846,869,892,916 in the lower part of dogu.jpg.
 // Extend that spacing along obscured parts of the south elevation.
 const spacing=23/((960-840)/17)
 for(const i of [0,5]){
  const w=base.walls[i],n=Math.round(w.length/spacing)
  for(let j=0;j<n;j++){
   w.bar(j/n,(j+.38)/n,foot,deck,1,.38)
   const q=t=>cap[i].map((x,k)=>x+(cap[(i+1)%cap.length][k]-x)*t/n)
   const A=q(j+.38),B=q(j+1)
   quad(q(j),A,A,q(j),foot,deck,1)
   for(const [lo,hi] of [[foot,band],[band,deck]]){
    quad(A,B,B,A,lo,hi,76)
   }
  }
 }
 prism(inset(2*lip),deck,edge,2)
 fill(wall,edge,3)
 prism(wall,edge,sill,3)
 const body=detail(wall,g)
 for(const [i,w] of body.walls.entries()){
  const u=wall[i],v=wall[(i+1)%wall.length]
  if(i!==0&&i!==5){
   quad(u,v,v,u,sill,head,19)
   continue
  }
  // Three bays across the short end. Four narrow panes form the
  // visible repeating window module on the long side.
  const n=i===0?3:Math.round(w.length/(body.walls[0].length/3))
  for(let j=0;j<n;j++){
   const q=t=>u.map((x,k)=>x+(v[k]-x)*t/n)
   const A=q(j),B=q(j+1)
   quad(A,B,B,A,sill,head,i===0?74:75)
   w.bar(j/n,(j+.065)/n,sill,head,3,.31)
   w.bar((j+.47)/n,(j+.51)/n,sill,head,2,.16)
  }
 }
 for(const y of levels)body.belt(y-.22,y+.22,3,.48)
 body.belt(edge,edge+.6,2,.31)
 fill(wall,head,3)
 // The setback leaves the corner columns visible below the canopy.
 const core=inset(lip*3)
 prism(core,head,soffit,2)
 for(const i of [0,4,5]){
  const q=wall[i]
  prism([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[q[0]+x*.56,q[1]+z*.56]),head,soffit,1)
 }
 for(const i of [0,5]){
  const w=body.walls[i],n=i===0?2:Math.round(w.length/(body.walls[0].length/2))
  for(let j=1;j<n;j++)w.bar(j/n-.48/w.length,j/n+.48/w.length,head,soffit,1,.55)
 }
 fill(cap,soffit,3)
 prism(cap,soffit,h,1)
 const centre=cap[0].map((x,i)=>mean(x,cap[4][i]))
 return {osm,x:centre[0],z:centre[1],h,envelope,derived:true,region:'east',
  name:'Güneydoğu avlusu · Saçaklı ofis kanadı',short:'Saçaklı ofis',photo:'dogu',camera:'dogu-wing',focus:'97%',az:-.62,
  note:'VakıfBank’ın sağında, cam cephenin üzerinde açık bir teras ve geniş bir saçak görülüyor.',
  check:'Haritadaki yapının güney kanadı işlendi. Blok adı, arka cephe ve kapalı bölümlerin ölçüleri doğrulanmadı.'}
}
