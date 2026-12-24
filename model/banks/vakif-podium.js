import {elevation} from './tcmb.js'
import {detail} from './details.js'

// SP Architects 1920 x 1014 plan. Fourfold enlargement rotated clockwise
// by 45 degrees around (3990,2650), displayed at (550,370) in the crop.
export function sitePoint([i,j],[a,b,c,d]){
 const u=(3990+(i+j-920)/Math.SQRT2)/4,v=(2650+(j-i+180)/Math.SQRT2)/4
 return [a*u-b*v+c,b*u+v*a+d]
}
export const bases=[
 {deck:[100,281,538,464],glass:[189,295,315,450],camera:'south',at:[189,450],roof:832,edge:881},
 {deck:[564,282,1002,466],glass:[782,298,917,450],camera:'east',at:[917,450],roof:909,edge:944}
]
export function baseLevels(index,transform,cameras){
 const {camera,at,edge,roof}=bases[index-5]
 const corner=sitePoint(at,transform)
 return [edge,roof].map(y=>elevation(cameras[camera],corner,y))
}

// Front fin centres in 3x crops of vakif.jpg (1350,3370) and east.jpg
// (780,2760). Only the exposed runs are resolved. Undo perspective along
// each straight run using the camera depths at its first and last stations.
const ridges=[
 [95,138,181,223,264,302,337,369,400,433,469,503,536,565,593,621,651,682,711,740,766,793,820,848,874,898,920,941,959,979,1002],
 [126,151,176,201,227,252,280,307,335,363,392,421,451,480]
]
export function vakifPodium(index,transform,cameras,g){
 const {prism,quad,fill}=g
 const {deck,glass,camera}=bases[index-5]
 const [slab,roof]=baseLevels(index,transform,cameras)
 const [l,t,r,b]=deck
 const point=(u,v)=>sitePoint([u,v],transform)
 const rect=([x,y,X,Y])=>[point(x,y),point(X,y),point(X,Y),point(x,Y)]
 // The thicknesses, soffit setback and relief are visual offsets.
 const body=rect([l+9,t+4,r-9,b-13])
 prism(body,-.5,slab-.68,48,body,null)
 const plate=rect(deck)
 prism(plate,slab-.68,slab,49,plate,6)
 const box=rect(glass)
 fill(box,roof,6)
 for(let j=0;j<4;j++){
  const a=box[j],b=box[(j+1)%4]
  if(j===2)quad(b,a,a,b,slab,roof,index===5?52:53)
  else quad(a,b,b,a,slab,roof,50)
 }
 const {walls,belt}=detail(box,g)
 belt(roof-.24,roof,3,.18)
 belt((roof+slab)/2-.07,(roof+slab)/2+.07,3,.1)
 // Faces visible on the approach. Do not repeat the grid on hidden faces.
 for(const [side,n] of index===5?[[1,12],[2,8]]:[[1,11],[2,12]]){
  for(let j=0;j<n;j++)walls[side].bar(j/n,j/n+.004,slab,roof,3,.1)
 }
 const [x,eye,z,az,tilt]=cameras[index===5?"vakif":camera].camera
 const depth=u=>{
  const [X,Z]=point(u,b)
  return ((x-X)*Math.sin(az)+(z-Z)*Math.cos(az))*Math.cos(tilt)+(slab-eye)*Math.sin(tilt)
 }
 const start=index===5?glass[0]:glass[0]-8,end=r-14
 const marks=ridges[index-5]
 const stations=marks.map(px=>{
  const q=(px-marks[0])/(marks.at(-1)-marks[0])
  return start+(end-start)*q*depth(start)/((1-q)*depth(end)+q*depth(start))
 })
 const height=slab-.68
 function fin(u,side=false){
  const section=d=>side?rect([r-10,u-.5,r-d,u+.5]):rect([u-.5,b-14,u+.5,b-d])
  // A break in slope is visible partway below the eave in both views.
  const profile=[[0,8],[.48,8],[.66,7],[1,1]]
  for(let j=1;j<profile.length;j++){
   const [a,d]=profile[j-1],[A,D]=profile[j]
   prism(section(d),height*a,height*A,51,section(D),null)
  }
 }
 for(const u of stations)fin(u)
 // Two groups of five exposed ribs frame the east opening.
 if(index===6)for(const v of [300,308,316,324,332,408,416,424,432,440])fin(v,true)
}
