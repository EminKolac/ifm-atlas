import {detail} from './details.js'
import {elevation} from './tcmb.js'

// south.jpg, left ends of the vents, projected right limits and
// highlights resolved across the visible portion of each vent.
// The foreground hides the right part of the lowest one.
const vents=[
 [422,445,436,[336,340,344,348,352,355,359,363,366,370,374,377,381,384,388,391,395,398,402,405,408,412,415,418,422,425,428]],
 [543,566,440,[338,342,346,350,354,357,361,365,369,373,376,380,384,387,391,395,398,402,405,409,412,416,419,422,426,429,434,437]],
 [675,699,444,[339,343,347,351,355,359,363,367,371,375,379,383,386,390,394,398,401,405,409,412,416,419,423,426,430,433,438]],
 [817,845,448,[338,343,347,351,356,360,364,368,372,376,380,384,388,392,396]]
]

export function halk({p,h,cameras},g){
 // Two intermediate OSM nodes are podium junctions, not tower corners.
 p=[p[0],p[2],p[3],p[5]]
 const {walls}=detail(p,g)
 const bay=(334-298)/(436-298)
 const joint=p[3].map((x,i)=>x+bay*(p[2][i]-x))
 // Two readings per visible rail in the same photograph. The lower
 // right end of the fourth vent is hidden, so use only the joint there.
 const far=new Map([[334,385],[422,470],[445,492],[543,581],[566,602],[675,699],[699,722]])
 const atJoint=y=>elevation(cameras.south,joint,y)
 const H=y=>{
  const near=atJoint(y)
  return far.has(y)?(near+elevation(cameras.south,p[2],far.get(y)))/2:near
 }
 const shoulder=H(334)
 const panel=(i,y,top,k)=>{
  const a=p[i],b=p[(i+1)%4]
  if(k===23)g.quad(a,b,b,a,y,top,k,-1/(1-bay),1,1)
  else g.quad(a,b,b,a,y,top,k)
 }
 // West end in south.jpg is uninterrupted. North.jpg shows the
 // opposite end with horizontal ventilation grilles.
 // West lintel thickness at the near corner, y=273..284 in south.jpg.
 const westTop=h+elevation(cameras.south,p[3],284)-elevation(cameras.south,p[3],273)
 panel(3,0,westTop,58)
 panel(3,westTop,h,1)
 panel(0,0,shoulder,19)
 for(const i of [0,1])panel(i,shoulder,h,5)
 // The photographed stone sign ends at x=411, before the projecting glass.
 const cut=(436-411)/(436-298)
 const end=p[2].map((x,i)=>x+cut*(p[3][i]-x))
 g.quad(p[2],end,end,p[2],shoulder,h,5)
 g.quad(end,p[3],p[3],end,shoulder,h,60)
 g.fill(p,h,6)
 for(const [i,face] of walls.entries()){
  face.bar(0,.045,0,h,1,.58)
  face.bar(.955,1,0,h,1,.58)
  if(i!==1&&i!==2)continue
  let upper=shoulder
  const width=i===2?1-bay:1
  for(const [a,b,right,highlights] of vents){
   panel(i,H(a),upper,i===2?23:59)
   panel(i,H(b),H(a),2)
   face.bar(0,width,H(a),H(a)+atJoint(a-3)-atJoint(a),3,.46)
   face.bar(0,width,H(b)+atJoint(b+3)-atJoint(b),H(b),3,.46)
   if(i===2)for(const x of highlights){
    const u=width*(right-x)/(right-334)
    face.bar(u-.003,u+.003,H(b),H(a),3,.32)
   }
   upper=H(b)
  }
  panel(i,0,upper,19)
 }
 const front=walls[2]
 front.bar(1-bay,1,0,shoulder,2,.53)
 for(const px of [299,304,309,314,319,324,329,334]){
  const u=1-(px-298)/(436-298)
  front.bar(u-.006,u+.006,0,shoulder,1,.62)
 }
 // Rendering offsets are not surveyed dimensions.
}
