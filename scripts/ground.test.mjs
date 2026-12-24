import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {ground} from '../model/ground.js'
import assert from 'node:assert/strict'
const glb=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
const floor=ground(scene.children[0].geometry)
assert.notEqual(floor(45,-24),null)
assert.equal(floor(2010,0),null)
assert.equal(floor(-36,12),null)
let blocked=0,samples=0
for(let i=0;i<360;i++){
 let y=floor(45,-24)
 const angle=i*Math.PI/180
 for(let step=1;step<=900;step++){
  const h=floor(45+.2*step*Math.sin(angle),-24+.2*step*Math.cos(angle))
  if(h===null){blocked++;break}
  if(Math.abs(h-y)>.85)break
  assert(Number.isFinite(h))
  y=h;samples++
 }
}
assert(blocked>200&&samples>10000)
console.log({blocked,samples})
