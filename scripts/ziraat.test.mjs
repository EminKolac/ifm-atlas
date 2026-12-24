import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {areas} from '../model/banks/ziraat-areas.js'
const bytes=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const {position:p,_source:s,_tower:t,_kind:k}=scene.children[0].geometry.attributes
for(const id of [1,2]){
 const levels=new Map(),screen=[],values=areas.map(row=>row[id-1]).filter(v=>v!=null)
 assert.equal(values.length,id===1?38:32)
 assert.equal(values[id===1?20:16],id===1?1163.14:1138.75)
 let top=0
 for(let i=0;i<p.count;i++){
  if(t.getX(i)!==id+1)continue
  const y=p.getY(i)
  top=Math.max(y,top)
  if(k.getX(i)===18){
   assert.equal(s.getX(i),3)
   screen.push(y)
  }
  if(k.getX(i)!==20+id||y===0)continue
  if(!levels.has(y))levels.set(y,[])
  levels.get(y).push(p.getX(i))
 }
 assert(Math.abs(top-(id===1?219.2:193.5))<.001)
 assert(screen.length>0&&Math.min(...screen)>0&&Math.max(...screen)<top)
 const widths=[...levels].sort(([a],[b])=>a-b).map(([,x])=>Math.max(...x)-Math.min(...x))
 const usable=values.filter((v,i)=>i!==(id===1?20:16))
 assert.equal(widths.length,usable.length)
 for(const [i,width] of widths.entries()){
  assert(Math.abs((width/Math.max(...widths))**2-usable[i]/Math.max(...usable))<.00001)
 }
 console.log('Ziraat',id,widths.length,'sections',top.toFixed(1),'m')
}
