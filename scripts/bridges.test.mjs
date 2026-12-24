import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {ground} from '../model/ground.js'
import assert from 'node:assert/strict'
const glb=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
const floor=ground(scene.children[0].geometry)
import * as T from 'three'
import {decks,lines,deckAt} from '../model/bridges.js'
const crossings=JSON.parse(await readFile('model/crossings.json'))
const mesh=scene.children[0],geo=mesh.geometry
mesh.material=new T.MeshBasicMaterial({side:T.DoubleSide})
const {position:p,_kind:k,_source:s}=geo.attributes
const ray=new T.Raycaster()
const heights=(x,z)=>{
 ray.set(new T.Vector3(x,450,z),new T.Vector3(0,-1,0))
 return ray.intersectObject(mesh,false).map(r=>[k.getX(r.face.a),r.point.y])
}
assert.equal(decks.length,11)
assert.equal(lines.size,35)
assert.equal(new Set(decks.flatMap(d=>d.roads)).size,14)
let area=0
const counts=new Map()
for(let j=0;j<geo.index.count;j+=3){
 const [a,b,c]=geo.index.array.subarray(j,j+3)
 const kind=k.getX(a)
 if(kind<38||kind>41)continue
 assert.equal(s.getX(a),4)
 const dx=p.getX(b)-p.getX(a),dz=p.getZ(b)-p.getZ(a)
 const ex=p.getX(c)-p.getX(a),ez=p.getZ(c)-p.getZ(a)
 area+=Math.abs(dx*ez-dz*ex)/2
 counts.set(kind,(counts.get(kind)||0)+1)
}
const ringArea=ring=>Math.abs(ring.reduce((v,[x,z],i)=>{
 const [u,w]=ring[(i+1)%ring.length]
 return v+x*w-z*u
},0))/2
const expected=decks.reduce((a,d)=>a+ringArea(d.ring),0)
console.log('Decks, area rendered / mapped',counts,area,expected)
assert(Math.abs(area-expected)/expected<.0001)
assert.deepEqual([...counts.keys()].sort(),[38,39,40,41])
assert.equal(crossings.length,41)
const gaps=[]
for(const [id,road,x,z] of crossings){
 const hits=heights(x,z)
 const top=hits.find(([kind])=>kind>=38&&kind<=41)?.[1]
 const below=hits.find(([kind])=>[9,10,43,44].includes(kind))?.[1]
 const under=floor(x,z)
 assert.equal(deckAt({x,z})?.id,id)
 assert(top>below+.21&&under!=null&&under<top,'Crossing '+id+' / '+road+' '+JSON.stringify({hits,under}))
 gaps.push(top-below)
}
console.log('Crossing count, min and max rendered separation',gaps.length,Math.min(...gaps),Math.max(...gaps))
// Re-read the delivered canopy and site grid independently of crowns.py.
const records=await readFile('public/site.bin'),grid=new Uint8Array(3840*2028)
let offset=0
for(let i=0;i<records.length;i+=3){
 const end=offset+records.readUInt16LE(i+1)
 grid.fill(records[i],offset,end)
 offset=end
}
assert.equal(offset,grid.length)
const {transform:[a,b,c,d]}=JSON.parse(await readFile('public/plan.json'))
const raw=await readFile('public/crowns.bin')
assert.equal(raw.length,162956*6)
for(let i=0;i<raw.length;i+=6){
 const x=raw.readInt16LE(i)/10,z=raw.readInt16LE(i+4)/10
 const u=Math.floor(2*((x-c)*a+(z-d)*b)/(a*a+b*b))
 const v=Math.floor(2*((z-d)*a-(x-c)*b)/(a*a+b*b))
 if(u>=0&&u<3840&&v>=0&&v<2028)assert(grid[u+3840*v]<4)
 assert(!deckAt({x,z}))
}
