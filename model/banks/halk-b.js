import {detail} from './details.js'
import {elevation} from './tcmb.js'

// OSM 922036232. p[1]..p[2] is seen at a grazing angle in north.jpg.
// The logo to its left belongs to the taller tower behind it.
export function halkB({p,h,cameras},g){
 const {quad,fill}=g
 // Halk GYO April 2022, printed page 57. On the 685px scan,
 // crop origin (184,146): outer long edges 18..378 and 18..364,
 // shoulders at 291 and 277. The narrow returns step in ~10px
 // per side and the glass sits between the two outer blades.
 const at=(u,w)=>p[0].map((v,j)=>v+u*(p[1][j]-v)+w*(p[3][j]-v))
 const shoulderA=(291-18)/(378-18), shoulderB=(277-18)/(364-18)
 const recess=10/276, blade=12/276
 const A=at(shoulderA,0),B=at(shoulderB,1)
 const glass=[at(346/360,recess+blade),at(333/346,1-recess-blade)]
 const ring=[p[0],A,at(shoulderA,recess),at(1,recess),at(1,recess+blade),glass[0],
  glass[1],at(1,1-recess-blade),at(1,1-recess),at(shoulderB,1-recess),B,p[3]]
 const {walls}=detail(ring,g)
 // Joint rows at both ends in east.jpg and at the exposed left
 // edge in north.jpg. The podium hides the last two sightlines.
 const observed=new Map([[607,[595,500]],[685,[675,568]],[704,[695,586]],
  [783,[776,658]],[802,[796,679]]])
 const H=row=>{
  const left=elevation(cameras.east,glass[0],row)
  if(!observed.has(row))return left
  const [far,north]=observed.get(row)
  return (left+elevation(cameras.east,glass[1],far)+elevation(cameras.north,glass[0],north))/3
 }
 const shoulder=H(607)
 // East, 960 x 1280. Read the three glazed groups at the left edge.
 // The lower edge of the third group is partly hidden by the podium.
 // Bright transoms near x=466, not mechanical grilles.
 const screens=[[607,685,632,656],[704,783,729,754],[802,881,829,854]]
 const face=walls[5]
 for(const [group,[a,b,...rails]] of screens.entries()){
  for(const y of rails){
   const centre=H(a)+(H(b)-H(a))*(y-a)/(b-a)
   const half=(H(a)-H(b))/(b-a)
   face.bar(0,1,centre-half,centre+half,1,.41)
  }
  quad(glass[0],glass[1],glass[1],glass[0],H(b),H(a),24,1,1,group*2)
  for(const x of [461,474,489,522,537,553]){
   const u=(x-461)/(553-461)
   face.bar(Math.max(0,u-.009),Math.min(1,u+.009),H(b),H(a),1,.25)
  }
 }
 // Bright vertical strokes in east.jpg. Keep the two samples separate.
 // These are resolved highlights, not a count of all mechanical louvers.
 for(const [a,b,fins] of [
  [685,704,[467,475,478,482,486,489,493,497,500,504,508,512,515,519,523,527,530,534,538,542,545,549]],
  [783,802,[468,475,479,483,487,490,494,498,502,505,509,513,517,520,524,528,532,536,540,543,547]]
 ]){
  quad(glass[0],glass[1],glass[1],glass[0],H(b),H(a),2)
  for(const x of fins){
   const u=(x-461)/(553-461)
   face.bar(u-.005,u+.005,H(b),H(a),1,.32)
  }
  for(const y of [a,b]){
   const half=(elevation(cameras.east,glass[0],y-1)-elevation(cameras.east,glass[0],y+1))/2
   face.bar(0,1,H(y)-half,H(y)+half,3,.46)
  }
 }
 // The stone head is set back to the two shoulders. A continuous
 // full-depth cap here hides the real step seen in both photographs.
 quad(A,B,B,A,shoulder,h,72)
 fill(ring.slice(1,11),shoulder,6)
 quad(glass[0],glass[1],glass[1],glass[0],0,H(881),19)
 // North, 960 x 960. Uninterrupted blue glazing in a stone surround.
 // Roof corners (202,424)..(294,447), glass (208,432)..(288,452).
 const front=walls[10]
 const lintel=elevation(cameras.north,B,432)-elevation(cameras.north,B,424)
 quad(B,p[3],p[3],B,0,h+lintel,57)
 quad(B,p[3],p[3],B,h+lintel,h,1)
 front.bar(0,6/92,0,h,1,.58)
 front.bar(86/92,1,0,h,1,.58)
 // North, y=470. Jamb limits and seven visible dark mullions.
 for(const px of [214,225,236,246,257,267,277]){
  const u=6/92+(px-204)/(284-204)*80/92
  front.bar(u-.009,u+.009,0,h+lintel,2,.18)
 }
 for(const i of [1,2,3,4,6,7,8,9]){
  const a=ring[i],b=ring[i+1]
  if(i===8){
   quad(a,b,b,a,0,H(881),1)
   quad(a,b,b,a,H(881),shoulder,73)
  }else if(i===3||i===4||i===7){
   quad(a,b,b,a,0,shoulder,2)
  }else quad(a,b,b,a,0,shoulder,1)
 }
 // Unobserved returns use plain glazing. Relief is for rendering only.
 for(const i of [0,11]){
  const a=ring[i],b=ring[(i+1)%ring.length]
  quad(a,b,b,a,0,shoulder,19)
  quad(a,b,b,a,shoulder,h,5)
 }
 // Right return in east.jpg. At row 639, bright fins appear
 // between the end of the screen and the stone edge (x=553..583).
 for(const x of [557,561,566,570,574,579]){
  const u=(x-553)/30
  walls[8].bar(u-.014,u+.014,H(881),shoulder,3,.24)
 }
 fill([p[0],A,B,p[3]],h,6)
}
