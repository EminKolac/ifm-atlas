import {detail} from './details.js'
import {elevation} from './tcmb.js'

// OSM 922036232. p[1]..p[2] is seen at a grazing angle in north.jpg.
// The logo to its left belongs to the taller tower behind it.
export function halkB({p,h,cameras},g){
 const {quad,fill}=g
 const {walls}=detail(p,g)
 const H=row=>elevation(cameras.east,p[1],row)
 const shoulder=H(607)
 // East, 960 x 1280. Read the three glazed groups at the left edge.
 // The lower edge of the third group is partly hidden by the podium.
 const screens=[[607,685],[704,783],[802,881]]
 const face=walls[1]
 for(const [a,b] of screens){
  quad(p[1],p[2],p[2],p[1],H(b),H(a),24)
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
  quad(p[1],p[2],p[2],p[1],H(b),H(a),2)
  for(const x of fins){
   const u=(x-461)/(553-461)
   face.bar(u-.005,u+.005,H(b),H(a),1,.32)
  }
  for(const y of [a,b])face.bar(0,1,H(y+1),H(y-1),3,.46)
 }
 quad(p[1],p[2],p[2],p[1],shoulder,h,5)
 quad(p[1],p[2],p[2],p[1],0,H(881),19)
 // North, 960 x 960. Uninterrupted blue glazing in a stone surround.
 // Roof corners (202,424)..(294,447), glass (208,432)..(288,452).
 const front=walls[2]
 const lintel=elevation(cameras.north,p[2],432)-elevation(cameras.north,p[2],424)
 quad(p[2],p[3],p[3],p[2],0,h+lintel,57)
 quad(p[2],p[3],p[3],p[2],h+lintel,h,1)
 front.bar(0,6/92,0,h,1,.58)
 front.bar(86/92,1,0,h,1,.58)
 // Unobserved returns use plain glazing. Relief is for rendering only.
 for(const i of [0,3]){
  const j=(i+1)%4
  quad(p[i],p[j],p[j],p[i],0,shoulder,19)
  quad(p[i],p[j],p[j],p[i],shoulder,h,5)
 }
 fill(p,h,6)
}
