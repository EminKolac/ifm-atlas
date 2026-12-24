import {elevation} from './tcmb.js'
import {detail} from './details.js'

const interpolate=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
function foot(p,a,b){
 const [u,v]=b.map((x,i)=>x-a[i])
 return interpolate(a,b,((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v))
}

// OSM ground outlines constrain the outer edges. Only visible wings are
// represented. Exposed roof elevations come from fixed photographic cameras.
export function wings(map,index,cameras){
 const polygon=osm=>map.blocks.find(([id])=>id===osm)[2]
 const tower=polygon(map.towers[index].osm)
 if(index===3){
  const p=polygon(1312252006)
  // Close each wing at the tower return, staying inside the parcel.
  return [
   {ring:[p[1],p[2],p[3],foot(tower[2],p[3],p[4]),tower[2]],
    roof:elevation(cameras.ziraat,p[2],986),edge:elevation(cameras.ziraat,p[2],1073)},
   {ring:[p[6],p[5],p[4],foot(tower[3],p[3],p[4]),tower[3]],
    roof:elevation(cameras.south,p[5],827),edge:elevation(cameras.south,p[5],942)}
  ]
 }
 const p=polygon(1312252001)
 // Halk GYO April 2022, printed p.56 lower drawing, 685 x 969.
 // At the right end the tower stops near row 681. The freestanding
 // podium spans rows 707..758. Apply that fraction to the mapped gap.
 const front=foot(tower[1],p[3],p[4])
 const back=interpolate(front,tower[1],(758-707)/(758-681))
 // Intersect the parallel rear edge with the two mapped returns.
 const depth=q=>(q[0]-p[3][0])*(p[4][1]-p[3][1])-(q[1]-p[3][1])*(p[4][0]-p[3][0])
 const shift=(a,b)=>interpolate(a,b,depth(back)/depth(b))
 return [{ring:[shift(p[3],p[2]),p[3],p[4],shift(p[4],p[5])],
          roof:elevation(cameras.north,p[4],752),edge:elevation(cameras.north,p[4],835)}]
}

export function halkPodium(map,index,cameras,g){
 for(const [n,{ring,roof,edge}] of wings(map,index,cameras).entries()){
  const {walls}=detail(ring,g)
  const side=index===3?0:2
  // Slab thickness and mullion relief are display offsets only.
  g.prism(ring,0,edge,19,ring,null)
  for(let j=0;j<ring.length;j++){
   const a=ring[j],b=ring[(j+1)%ring.length]
   if(j===side)g.quad(a,b,b,a,edge,roof,index===4?62:64+n)
   else g.quad(a,b,b,a,edge,roof,61)
  }
  g.fill(ring,roof,63)
  const wall=walls[side]
  wall.bar(0,1,roof-.42,roof,1,.32)
  wall.bar(0,1,edge,edge+.32,1,.32)
  if(index===4){
   // north.jpg, x=48..128. Vertical dividers on the short glazed face.
   for(const x of [48,62,75,89,102,115,128]){
    const u=(x-48)/80
    wall.bar(Math.max(0,u-.014),Math.min(1,u+.014),edge,roof,1,.23)
   }
  }else{
   // South return behind the foreground flag, and the shorter return
   // visible in ziraat.jpg. Do not duplicate obscured interior divisions.
   const posts=n===0?[0,(808-787)/(808-779),1]:[0,(387-335)/(439-335),1]
   for(const u of posts){
    const half=(u===0||u===1) ? .035 : .012
    wall.bar(Math.max(0,u-half),Math.min(1,u+half),edge,roof,1,.24)
   }
  }
 }
}
