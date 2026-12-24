import {viewerCameras} from '../photo-camera.js'
// Cross-sections of final GLB triangles, in the native 960px calibration
// frame. Null marks are obscured edges. Never silently omit projected misses.
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const json=async path=>JSON.parse(await readFile(path))
const glb=await readFile(process.argv[2]||'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
const viewer=process.argv.includes('--viewer')
const towers=await json('public/towers.json'),rows=await json(process.argv.includes('--vakif-views')?'model/vakif-views.json':process.argv.includes('--north-blocks')?'model/north-edges.json':process.argv.includes('--vakif26')?'model/vakif26.json':process.env.EAST==='yes'?'model/east.json':'model/outlines.json')
if(viewer&&!process.argv.includes('--north-blocks'))Object.assign(rows,await json('model/east.json'),await json('model/vakif-views.json'),await json('model/vakif26.json'))
// The left skyline belongs to A behind B. Keep the original assignment
// available for historical comparisons, without moving any image point.
if((viewer||process.argv.includes('--reviewed'))&&rows.north){
 rows.north=rows.north.flatMap(m=>m[0]===4&&[518,648].includes(m[1])?
  [[3,m[1],m[2],null],[4,m[1],null,m[3]]]:[m])
}
if(process.argv.includes('--vakif-views'))rows.vakif=(await json('model/outlines.json')).vakif
if(process.argv.includes('--north-blocks'))towers.push(...await json('public/offices.json'))
const external=process.env.COMPARE_REFERENCE==='yes'
const geo=external?(await import('./reference.mjs')).reference(scene,towers,(await json('public/map.json')).blocks,Number(process.env.REFERENCE_Y||0),Number(process.env.SKIP_TOWER??-1)):scene.children[0].geometry
const {position:p,_tower:ids}=geo.attributes
const idx=geo.index.array,cameras=await json(process.argv[3]||(process.env.EAST==='yes'?'public/east.json':'public/cameras.json'))
if(!external&&process.env.ATLAS_FACES){
 const triangles=towers.map(()=>[])
 for(let i=0;i<idx.length;i+=3){
  const id=ids.getX(idx[i])
  if(!id||id>towers.length)continue
  triangles[id-1].push(...Array.from(idx.slice(i,i+3),j=>[p.getX(j),p.getY(j),p.getZ(j)]))
 }
 const {writeFile}=await import('node:fs/promises')
 await writeFile(process.env.ATLAS_FACES,JSON.stringify(triangles))
}
// Same merge order as the viewer, including the replacement of vakif.
// Keep the historical cameras in the default benchmark.
if(viewer)Object.assign(cameras,...await Promise.all(viewerCameras.slice(1).map(name=>json('public/'+name+'.json'))))
const all=[]
for(const [key,marks] of Object.entries(rows)){
 const {size:[w,h],camera:[x,y,z,az,t,f,s,roll=0,ratio=1,shift=0]}=cameras[key]
 const X=new Float64Array(p.count),Y=new Float64Array(p.count)
 for(let i=0;i<p.count;i++){
  if(!ids.getX(i))continue
  const u=p.getX(i)-x,v=p.getY(i)-y,r=p.getZ(i)-z
  const a=u*Math.sin(az)+r*Math.cos(az)
  const d=v*Math.sin(t)-a*Math.cos(t)
  const L=u*Math.cos(az)-r*Math.sin(az),V=v*Math.cos(t)+a*Math.sin(t)
  X[i]=w/2+shift+f*(L*Math.cos(roll)+V*Math.sin(roll))/d
  Y[i]=h/2+s-f*ratio*(V*Math.cos(roll)-L*Math.sin(roll))/d
 }
 for(const [tower,row,left,right] of marks){
  let min=Infinity,max=-Infinity
  for(let i=0;i<idx.length;i+=3){
   if(ids.getX(idx[i])!==tower+1)continue
   for(let j=0;j<3;j++){
    const a=idx[i+j],b=idx[i+(j+1)%3]
    if((Y[a]>row)===(Y[b]>row))continue
    const u=X[a]+(X[b]-X[a])*(row-Y[a])/(Y[b]-Y[a])
    min=Math.min(min,u);max=Math.max(max,u)
   }
  }
  for(const [side,observed,projected] of [['left',left,min],['right',right,max]]){
   if(observed===null)continue
   all.push({key,tower,row,side,observed,projected,error:(Number.isFinite(projected)?Math.abs(projected-observed):w)*(viewer?960/w:1)})
  }
 }
}
function stats(points){
 const d=points.map(r=>r.error).sort((a,b)=>a-b),n=d.length
 return [n,points.filter(r=>!Number.isFinite(r.projected)).length,((d[(n-1)>>1]+d[n>>1])/2).toFixed(1),d[Math.ceil(.95*n)-1].toFixed(1),d.at(-1).toFixed(1)]
}
if(process.argv.includes('--json'))console.log(JSON.stringify(all))
else{
 console.log('name | edges | misses | median | p95 | maximum')
 towers.forEach((t,i)=>{const points=all.filter(r=>r.tower===i);if(points.length)console.log(t.short,...stats(points))})
 for(const key of Object.keys(rows))console.log(key,...stats(all.filter(r=>r.key===key)))
 console.log('overall',...stats(all))
}
