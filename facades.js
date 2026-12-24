import * as T from 'three'
// Image coordinates in Commons 960px previews. Rectangles isolate visible cladding only.
// Each tuple describes a photo patch, not a measurement in metres.
const faces=[
 ['merkez',1994,[324,867,515,851,324,1362,515,1353]],
 ['ikiz',1707,[637,154,706,154,706,1430,773,1430]],
 ['ikiz',1707,[259,483,349,483,227,1192,336,1192]],
 ['south',1280,[336,450,433,492,336,542,433,576]],
 ['east',1280,[463,609,551,596,464,682,551,673]],
 ['vakif',1280,[427,131,555,128,403,1025,583,1024]],
 ['dogu',1379,[626,718,708,726,631,1011,705,1016]],
 // West courtyard, north end, inner court and diagonal tower.
 // Avoid roof plant, foreground cupolas and adjacent buildings.
 ['west',719,[134,279,164,279,134,363,164,363]],
 ['north',960,[861,671,933,669,880,828,957,828]],
 ['north',960,[768,721,833,719,777,813,846,813]],
 ['north',960,[699,660,746,666,713,803,760,805]],
 // Exposed long elevations of the low glass wings.
 ['vakif',1280,[447,1065,595,1087,450,1147,600,1158]],
 ['east',1280,[304,917,419,911,304,946,419,943]],
 // West podium of Halkbank A.
 ['ziraat',1280,[808,993,779,986,813,1071,784,1071]],
 ['gold',800,[0,0,500,0,0,800,500,800],500],
 ['palladium',653,[0,0,500,0,0,653,500,653],500]
]
// Each photograph needs one sampler even when several patches use it.
const sampler=faces.map(([name])=>faces.findIndex(([photo])=>photo===name))
export async function materials(uni){
 const cache=new Map()
 const loader=new T.TextureLoader()
 await Promise.all(faces.map(async ([photo,size,corners,width=960],i)=>{
  if(!cache.has(photo))cache.set(photo,loader.loadAsync('./photos/'+photo+'.jpg'))
  const tex=await cache.get(photo)
  tex.anisotropy=4
  if(i===sampler[i])uni['tex'+i]={value:tex}
  uni['upper'+i]={value:new T.Vector4(...corners.slice(0,4).map((c,j)=>j%2?1-c/size:c/width))}
  uni['lower'+i]={value:new T.Vector4(...corners.slice(4).map((c,j)=>j%2?1-c/size:c/width))}
 }))
}
export const samples=faces.map((_,i)=>(i===sampler[i]?`uniform sampler2D tex${i}; `:'')+`uniform vec4 upper${i},lower${i};`).join('\n')+`
 vec3 facade(int id,vec2 st){
 `+faces.map((_,i)=>`if(id==${i}){
 vec4 ab=mix(lower${i},upper${i},st.y);
 return texture2D(tex${sampler[i]},mix(ab.xy,ab.zw,st.x)).rgb;
 }`).join('\n')+`return vec3(.5);}`
