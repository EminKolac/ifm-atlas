import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const bytes=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const {position:p,_tower:t,_source:s,_kind:k}=scene.children[0].geometry.attributes
const m=JSON.parse(await readFile('public/offices.json')).find(o=>o.osm===1303755060)
assert(Math.hypot(m.x-356.9,m.z-261.7)<.15)
const [,a,b]=m.envelope,A=Math.atan2(b[1]-a[1],b[0]-a[0])
const peaks=[],bays=new Set()
for(let i=0;i<p.count;i++)if(t.getX(i)===11){
 assert.equal(s.getX(i),3)
 const x=p.getX(i)-m.x,z=p.getZ(i)-m.z,h=(p.getY(i)-m.base)/m.span
 const u=(x*Math.cos(A)+z*Math.sin(A))/m.span,w=(z*Math.cos(A)-x*Math.sin(A))/m.span
 if(h>.001)assert(Math.abs(u)<.82&&w> -1.02&&w<.85)
 if(k.getX(i)===30&&Math.abs(u)<.001&&w<-.5)peaks.push(h)
 if(k.getX(i)===31&&u>.5&&Math.abs(h-.421)<.001)bays.add(Math.round(w*100))
}
assert.equal(bays.size,8)
// Front landmark rows at width 1000. Compare projected fractions only,
// not metres. IMG_0497 has a different crop and no surveyed camera.
const rows=[[52,92,180,278,352],[39,82,183,306,388]]
const delta=rows[0].map((r,i)=>Math.abs((r-52)/(615-52)-(rows[1][i]-39)/(706-39)))
assert(Math.max(...delta)<.025)
for(const row of rows[0]){
 const height=(615-row)/(840-.19*(615-row))
 assert(peaks.some(h=>Math.abs(h-height)<.024),'Missing front band at row '+row)
}
console.log('Cami · 4 yan pencere çifti, 5 kemer noktası, kareler arası en büyük oran farkı',Math.max(...delta))
