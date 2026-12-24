import {exportEarth,exportGardens,exportHalk} from "./earth.mjs"
import {Document,NodeIO} from '@gltf-transform/core'
import {EXTMeshoptCompression} from '@gltf-transform/extensions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {loadMap} from '../terrain.js'
import {compile} from '../model/compile.js'
const map=await loadMap(async(name,Type)=>{
 const data=await readFile('public/'+name)
 return Type?new Type(data.buffer.slice(data.byteOffset,data.byteOffset+data.length)):JSON.parse(data)
})
const readJSON=async path=>JSON.parse(await readFile(path))
const cameras=Object.assign({},...await Promise.all(
 ['cameras','east','vakif-views'].map(id=>readJSON('public/'+id+'.json'))
))
cameras.shortCrown=await readJSON('model/vakif-short-fit.json')
cameras.vakifCrown=await readJSON('model/vakif-crown.json')
cameras.facadeViews=await readJSON('public/full-frame.json')
const {pos,uv,kind,evidence,tower,indices,offices}=compile(map,await readJSON('model/site.json'),cameras)
const doc=new Document(),buffer=doc.createBuffer(),primitive=doc.createPrimitive()
function array(type,data){return doc.createAccessor().setType(type).setArray(data).setBuffer(buffer)}
const attributes={
 POSITION:array('VEC3',Float32Array.from(pos)),TEXCOORD_0:array('VEC2',Float32Array.from(uv)),
 _KIND:array('SCALAR',Uint8Array.from(kind)),_SOURCE:array('SCALAR',Uint8Array.from(evidence)),_TOWER:array('SCALAR',tower)
}
for(const [name,acc] of Object.entries(attributes)){
 assert.equal(acc.getCount(),pos.length/3)
 assert(acc.getArray().every(Number.isFinite))
 primitive.setAttribute(name,acc)
}
assert(indices.every(i=>i>=0&&i<tower.length))
assert.equal(new Set(tower).size,map.towers.length+offices.length+1)
primitive.setIndices(array('SCALAR',Uint32Array.from(indices)))
doc.createScene().addChild(doc.createNode('Atlas').setMesh(doc.createMesh().addPrimitive(primitive)))
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const io=new NodeIO().registerExtensions([EXTMeshoptCompression]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const plain=await io.writeBinary(doc)
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE})
const bytes=await io.writeBinary(doc)
const result=(await io.readBinary(bytes)).getRoot().listMeshes()[0].listPrimitives()[0]
for(const [name,acc] of Object.entries(attributes))assert.deepEqual(result.getAttribute(name).getArray(),acc.getArray())
const out=result.getIndices().getArray()
assert.equal(indices.length,out.length)
// Meshopt may rotate the three indices of a face while preserving winding.
for(let i=0;i<out.length;i+=3){
 const a=indices[i],b=indices[i+1],c=indices[i+2],x=out[i],y=out[i+1],z=out[i+2]
 assert(a===x&&b===y&&c===z||a===y&&b===z&&c===x||a===z&&b===x&&c===y)
}
assert(bytes.length<plain.length)
console.log({vertices:tower.length,triangles:indices.length/3,plain:plain.length,meshopt:bytes.length})
await writeFile('public/atlas.glb',bytes)
await writeFile('public/offices.json',JSON.stringify(offices))
await exportEarth(map,offices)
await exportGardens(map.plan.transform)

await exportHalk(map,cameras)
