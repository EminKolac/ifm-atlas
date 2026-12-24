import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const buf=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'')
const {position:p,_source:s,_tower:t,_kind:k}=scene.children[0].geometry.attributes
const list=JSON.parse(await readFile('public/offices.json'))
const points=JSON.parse(execFileSync(process.execPath,['scripts/outlines.mjs','public/atlas.glb','public/cameras.json','--north-blocks','--json'],{env:{...process.env,COMPARE_REFERENCE:'no',ATLAS_FACES:''}}))
assert.equal(points.length,24)
assert(points.every(o=>Number.isFinite(o.projected)))
for(const [i,[id,count,median,peak]] of [[922036231,4,42.1,46.4],[1312251985,7,27.1,32.2],[1132948420,8,25.3,35],[1312251998,5,14.8,15.8]].entries()){
 const o=list[i+4]
 assert.equal(o.osm,id)
 const samples=points.filter(v=>v.tower===i+11)
 assert.equal(new Set(samples.map(v=>v.key)).size,i?2:1)
 const d=samples.map(v=>v.error).sort((a,b)=>a-b)
 assert.equal(d.length,count)
 const mid=(d[(count-1)>>1]+d[count>>1])/2
 assert(mid<median&&d.at(-1)<peak)
 let low=Infinity,high=-Infinity,faces=0
 for(let j=0;j<p.count;j++)if(t.getX(j)===12+i){
  assert.equal(s.getX(j),3)
  low=Math.min(low,p.getY(j))
  high=Math.max(high,p.getY(j))
  if(k.getX(j)===34+i)faces++
 }
 assert(low<=0&&Math.abs(high-o.h)<.001&&faces>=16)
 console.log(o.short,count,mid.toFixed(1),d.at(-1).toFixed(1))
}
