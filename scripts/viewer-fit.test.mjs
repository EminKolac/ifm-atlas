import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {PerspectiveCamera,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {alignPhoto,viewerCameras} from '../photo-camera.js'

const json=async name=>JSON.parse(await readFile(name+'.json'))
const controls=await json('model/viewer-landmarks')
const views=Object.assign({},...await Promise.all(viewerCameras.map(name=>json('public/'+name))))
const bytes=await readFile('public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
 bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const {position:p,_tower:id}=scene.children[0].geometry.attributes
const towers={antenna:1,TCMB:1,ZA:2,ZB:3,HA:4,HB:5,VA:6,VB:7}
const camera=new PerspectiveCamera()
for(const [key,{xyz,labels,marks}] of Object.entries(controls)){
 assert.equal(xyz.length,marks.length)
 assert.equal(xyz.length,labels.length)
 alignPhoto(camera,views[key])
 let sum=0
 for(const [i,point] of xyz.entries()){
  const tower=towers[labels[i].split(/[-0-9]/)[0]]
  const target=new Vector3(...point)
  let distance=Infinity
  for(let j=0;j<p.count;j++)if(id.getX(j)===tower){
   distance=Math.min(distance,Math.hypot(p.getX(j)-target.x,p.getY(j)-target.y,p.getZ(j)-target.z))
  }
  const {x,y}=target.project(camera)
  const error=Math.hypot((1+x)*480-marks[i][0],(1-y)*640-marks[i][1])
  // Centre of the thin mast and the stepped pavilion caps, rounded
  // podium levels, otherwise a vertex of the measured plan contour.
  const tolerance=labels[i]==='antenna'?.25:labels[i].startsWith('TCMB')?.75:labels[i].endsWith('podium')?.05:.001
  assert(distance<tolerance,key+' '+labels[i]+' '+distance)
  sum+=error**2
 }
 const rms=Math.sqrt(sum/xyz.length)
 assert(rms<(key==='east'?30:14))
 console.log(key,'RMS',rms.toFixed(2))
}
const samples=JSON.parse(execFileSync(process.execPath,[
 'scripts/outlines.mjs','public/atlas.glb','public/cameras.json','--viewer','--json'
],{env:{...process.env,EAST:'no',COMPARE_REFERENCE:'no',ATLAS_FACES:''}}))
assert.equal(samples.length,138)
assert(samples.every(p=>Number.isFinite(p.projected)))
for(const [key,count,median,peak] of [['east',27,9,55],['ziraat',14,5,14]]){
 const errors=samples.filter(p=>p.key===key).map(p=>p.error).sort((a,b)=>a-b)
 assert.equal(errors.length,count)
 assert((errors[(count-1)>>1]+errors[count>>1])/2<median)
 assert(errors.at(-1)<peak)
}
