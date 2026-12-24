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
assert.equal(points.length,30)
assert(points.every(o=>Number.isFinite(o.projected)))
for(const [i,[id,count,median,peak]] of [[922036231,4,40.5,42.7],[1312251985,6,25.3,30.4],[1132948420,8,25.3,35],[1312251998,5,14.8,15.8],[1312251986,7,16.8,31.7]].entries()){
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
  if(k.getX(j)===(i===4?54:34+i))faces++
 }
 assert((i===4?low>0:low<=0)&&Math.abs(high-o.h)<.001&&faces>=16)
 console.log(o.short,count,mid.toFixed(1),d.at(-1).toFixed(1))
}
// Check the decoded wall faces, excluding projecting cornices and the shared deck.
const map=JSON.parse(await readFile('public/map.json'))
const inset=map.blocks.find(([id])=>id===1312251986)[2]
assert.deepEqual(list[8].envelope,inset)
const cut=inset[0][0]
assert(list[4].envelope.every(([x])=>x<=cut+.001))
let top=-Infinity,base=Infinity
for(let j=0;j<p.count;j++){
 const id=t.getX(j),kind=k.getX(j)
 if(id===12&&kind===34)assert(p.getX(j)<=cut+.001)
 if(id===12&&kind===11)top=Math.max(top,p.getY(j))
 if(id===16&&kind===54){
  assert(Math.abs(p.getX(j)-cut)<.001)
  base=Math.min(base,p.getY(j))
 }
}
assert(Math.abs(top-base)<.001)
