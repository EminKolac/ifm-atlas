import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {ground} from '../model/ground.js'
import assert from 'node:assert/strict'
const glb=await readFile(process.argv[2]||'public/atlas.glb')
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
const floor=ground(scene.children[0].geometry)
import {gardens,gardenPoint,pavingHeight} from '../model/gardens.js'
const {transform}=JSON.parse(await readFile('public/plan.json'))
// Probe interior spots away from the vertices used for tracing. Same plan,
// not independent as-built observations. Include gaps and pavement as controls.
const probes={
 north:{
  green:[[50,239],[420,247],[540,241],[137,306],[369,305],[621,302],[617,340],[515,386],[757,297]],
  pass:[[86,287],[355,249],[460,241],[465,304],[540,273],[681,225],[543,359]]
 },
 terrace:{
  green:[[436,173],[602,214],[435,267],[481,291],[620,340],[603,262],[552,406],[493,462],[600,477],[678,466],[435,539],[546,570],[577,638]],
  pass:[[458,304],[457,478],[544,242],[583,365],[560,466],[638,466],[578,610]]
 }
}
const {position:p,_kind:kind}=scene.children[0].geometry.attributes
let marked=0,open=0,total=0
for(const [frame,{beds,paths}] of Object.entries(gardens)){
 const project=pt=>gardenPoint(pt,frame,transform)
 const {green,pass}=probes[frame]
 const hits=green.filter(pt=>floor(...project(pt))===null).length
 const clear=pass.filter(pt=>floor(...project(pt))!==null).length
 console.log(frame,'blocked planting',hits,green.length,'open',clear,pass.length)
 if(process.argv[2])continue
 assert.equal(hits,green.length)
 assert.equal(clear,pass.length)
 marked+=beds.length
 for(const path of beds)for(const pt of path){
  const [x,z]=project(pt)
  let found=false
  for(let j=0;j<p.count;j++)if(kind.getX(j)===45&&Math.hypot(p.getX(j)-x,p.getZ(j)-z)<.001){found=true;break}
  assert(found)
 }
 for(const [name,start,end] of paths){
  const [x,z]=project(start),[u,v]=project(end)
  const length=Math.hypot(u-x,v-z),steps=Math.ceil(length/.1)
  total+=length
  for(let j=0;j<=steps;j++){
   for(const side of [-.25,0,.25]){
    const y=floor(x+(u-x)*j/steps+(v-z)*side/length,z+(v-z)*j/steps-(u-x)*side/length)
    assert(y!==null&&Math.abs(y-pavingHeight)<.01,name+' '+j+' '+side+' '+y)
   }
  }
  console.log(name,length.toFixed(1),steps+1)
  open++
 }
}
if(!process.argv[2]){
 assert.equal(marked,21)
 assert.equal(open,5)
 console.log('Total length',total.toFixed(1))
}
