import {elevation} from './tcmb.js'
import {detail} from './details.js'

// SP Architects, IFC site plan at 4x, crop (2980,1980).
// Only the two exposed screens and the visible glazed link are traced.
// No solids are inferred for the underground or internal bridge storeys.
const west=[[67,217],[73,207],[114,168],[201,259],[210,278],[203,293],
 [181,314],[167,321],[152,319],[143,313],[73,240],[66,227]]
const east=[[340,487],[432,401],[450,406],[463,420],[469,434],
 [465,451],[453,467],[401,516],[385,522],[371,518]]
const link=[[114,168],[154,135],[208,185],[286,200],[322,279],[286,280],
 [229,325],[191,361],[156,319],[208,272]]

export function ziraatPodium(transform,camera,index,g){
 const [a,b,c,d]=transform
 const point=([i,j])=>{
  const u=(2980+i)/4,v=(1980+j)/4
  return [a*u-b*v+c,b*u+a*v+d]
 }
 const {prism,quad}=g
 // West photo in a 960x719 frame. The roof and the bottom of the
 // illuminated screen lie on the same exposed corner.
 const corner=point([167,321])
 const roof=elevation(camera,corner,356)
 const sill=elevation(camera,corner,393)
 const poly=(index===1?east:west).map(point)
 const mid=k=>poly.reduce((sum,p)=>sum+p[k],0)/poly.length
 const center=[mid(0),mid(1)]
 const inset=s=>poly.map(p=>p.map((v,i)=>center[i]+(v-center[i])*s))
 const glass=inset(.94)
 prism(glass,0,sill,4)
 const {walls,belt}=detail(glass,g)
 for(const w of walls){
  if(w.length<4)continue
  // Column rhythm from the five glazed bays facing the street.
  for(let j=0;j<5;j++)w.bar(j/5,j/5+.025,0,sill,3)
 }
 belt(sill-.45,sill,1,.6)
 // Profile of the rounded bronze screen in KPF's street photograph
 // N773. Relative widths and row offsets, not surveyed thicknesses.
 const profile=[[0,.94],[.05,.98],[.17,1],[.76,1],[.90,.988],[1,.955]]
 for(let i=1;i<profile.length;i++){
  const [t,s]=profile[i-1],[T,S]=profile[i]
  const lo=inset(s),hi=inset(S)
  let distance=0
  for(let j=0;j<poly.length;j++){
   const k=(j+1)%poly.length
   const length=Math.hypot(poly[j][0]-poly[k][0],poly[j][1]-poly[k][1])
   quad(lo[j],lo[k],hi[k],hi[j],sill+t*(roof-sill),sill+T*(roof-sill),18,length,T-t,distance,t)
   distance+=length
  }
  if(i===profile.length-1)g.fill(hi,roof,6)
 }
 if(index===2){
  const atrium=link.map(point)
  prism(atrium,0,roof,4)
  detail(atrium,g).belt(roof-.6,roof,3,.3)
 }
}
