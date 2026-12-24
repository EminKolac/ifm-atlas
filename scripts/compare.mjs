// Compare local and separately supplied public benchmark material.
// Only aggregate edge errors are printed. Never copies external geometry.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const reviewed=process.argv.includes('--reviewed')
if(reviewed)console.log('Halkbank sol kenarları A Blok olarak işaretlendi.')
const combined=process.argv.includes('--all')
const east=process.argv.includes('--east')
const full=process.argv.includes('--full-frame')
const closeups=process.argv.includes('--vakif-views')||full
if(closeups&&(east||combined))throw Error('Yakın çekimleri ayrı ölçün')
const ref=process.argv[2]
if(!ref)throw Error('Harici karşılaştırma için yerel towers.glb yolu gerekli')
const towers=JSON.parse(readFileSync('public/towers.json'))
function measure(path,external,y=0,skip=-1,direction=east){
 const east=direction
 const output=execFileSync(process.execPath,['scripts/outlines.mjs',path,full?'public/full-frame.json':closeups?'public/vakif-views.json':east?'public/east.json':'public/cameras.json','--json',...(reviewed?['--reviewed']:[]),...(closeups?['--vakif-views']:[])],{
  env:{...process.env,EAST:east?"yes":"no",COMPARE_REFERENCE:external?'yes':'no',REFERENCE_Y:String(y),SKIP_TOWER:String(skip),ATLAS_FACES:''},
  stdio:['ignore','pipe','pipe']
 })
 return JSON.parse(output)
}
function score(observations){
 const d=observations.map(o=>o.error).sort((a,b)=>a-b),n=d.length
 return {count:n,misses:observations.filter(o=>o.projected==null).length,median:+((d[(n-1)>>1]+d[n>>1])/2).toFixed(1),p95:+d[Math.ceil(n*.95)-1].toFixed(1)}
}
const collect=(path,ext)=>combined?[...measure(path,ext,0,-1,false),...measure(path,ext,0,-1,true)]:measure(path,ext)
function portrait(path,external){
 return JSON.parse(execFileSync(process.execPath,['scripts/outlines.mjs',path,'public/full-frame.json','--vakif26','--json'],{
  env:{...process.env,EAST:'no',COMPARE_REFERENCE:external?'yes':'no',REFERENCE_Y:'0',SKIP_TOWER:'-1',ATLAS_FACES:''},
  stdio:['ignore','pipe','pipe']
 }))
}
const local=collect('public/atlas.glb',false),other=collect(ref,true)
if(full){
 console.log('Deneysel fotoğraf hizalaması · yatay ve düşey ölçekler farklı')
 local.push(...portrait('public/atlas.glb',false))
 other.push(...portrait(ref,true))
}
assert.equal(local.length,full?44:closeups?33:combined?111:east?27:84)
assert.deepEqual(local.map(({key,tower,row,side,observed})=>[key,tower,row,side,observed]),other.map(({key,tower,row,side,observed})=>[key,tower,row,side,observed]))
console.log('SHA256',createHash('sha256').update(readFileSync(ref)).digest('hex'))
if(closeups){
 for(const key of ['dogu','vakif','vakif26'])for(const tower of [0,5,6]){
  const subset=list=>list.filter(o=>o.key===key&&o.tower===tower)
  if(subset(local).length)console.log(key,towers[tower].short,score(subset(local)),score(subset(other)))
 }
}else{
console.table(towers.map((t,i)=>{
 const a=score(local.filter(o=>o.tower===i)),b=score(other.filter(o=>o.tower===i))
 return {tower:t.short,n:a.count,v4:a.median,ref:b.median,v4p95:a.p95,refp95:b.p95}
}))
console.log('V4',score(local),'Reference',score(other))
if(combined){
 console.log('Lower V4 error',local.filter((o,i)=>o.error<other[i].error).length)
}else{
console.log('Vertical sensitivity',[-7,7].map(y=>[y,score(measure(ref,true,y))]))
console.log('Omit each registration center',towers.map((_,i)=>score(measure(ref,true,0,i)).median))
}
}
