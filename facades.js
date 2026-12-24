import * as T from 'three'
// Image coordinates in Commons 960px previews. Rectangles isolate visible cladding only.
// Each tuple describes a photo patch, not a measurement in metres.
const faces=[
 ['merkez',1994,[324,810,522,801,324,1660,522,1650]],
 ['ikiz',1707,[537,193,765,192,552,1200,853,1200]],
 ['ikiz',1707,[211,506,403,500,182,1185,400,1185]],
 ['south',1280,[337,347,432,390,333,822,424,825]],
 ['north',960,[58,496,139,507,39,751,135,749]],
 ['vakif',1280,[427,131,555,128,403,1025,583,1024]],
 ['dogu',1379,[626,718,708,726,631,1011,705,1016]]
]
export async function materials(uni){
 const cache=new Map()
 const loader=new T.TextureLoader()
 await Promise.all(faces.map(async ([photo,size,corners],i)=>{
  if(!cache.has(photo))cache.set(photo,loader.loadAsync('./photos/'+photo+'.jpg'))
  const tex=await cache.get(photo)
  tex.anisotropy=4
  uni['tex'+i]={value:tex}
  uni['upper'+i]={value:new T.Vector4(...corners.slice(0,4).map((c,j)=>j%2?1-c/size:c/960))}
  uni['lower'+i]={value:new T.Vector4(...corners.slice(4).map((c,j)=>j%2?1-c/size:c/960))}
 }))
}
export const samples=faces.map((_,i)=>`uniform sampler2D tex${i}; uniform vec4 upper${i},lower${i};`).join('\n')+`
 vec3 facade(int id,vec2 st){
 `+faces.map((_,i)=>`if(id==${i}){
 vec4 ab=mix(lower${i},upper${i},st.y);
 return texture2D(tex${i},mix(ab.xy,ab.zw,st.x)).rgb;
 }`).join('\n')+`return vec3(.5);}`
