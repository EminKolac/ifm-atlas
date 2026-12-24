import {gardens,gardenPoint} from './model/gardens'
import {avenuePoint,walks} from './model/avenue'
import {ground} from './model/ground'
export function walking(canvas,cam,geometry,map,invalidate,exit){
 const $=s=>document.querySelector(s)
 let floor,active=false,last=0,drag,yaw=0,pitch=0
 const keys=new Set(),held=new Map()
 const world=p=>avenuePoint(p,map.plan.transform)
 const routes=walks.map(([label,p,q])=>{
  $('#walkPlace').add(new Option(label))
  const [x,z]=world(p),[u,v]=world(q)
  return [x,z,Math.atan2(x-u,z-v),.09]
 })
 for(const [i,p] of [[0,[540,351]],[1,[458,374]],[5,[690,374]]]){
  const {x,z,short}=map.towers[i], [u,v]=world(p)
  $('#walkPlace').add(new Option(short+' yönü'))
  routes.push([u,v,Math.atan2(u-x,v-z),.45])
 }
 for(const [frame,{paths}] of Object.entries(gardens)){
  for(const [name,p,q] of paths){
   const [x,z]=gardenPoint(p,frame,map.plan.transform)
   const [u,v]=gardenPoint(q,frame,map.plan.transform)
   $('#walkPlace').add(new Option(name))
   routes.push([x,z,Math.atan2(x-u,z-v),.09])
  }
 }
 function place(){
  stop()
  const [x,z,angle,tilt]=routes[$('#walkPlace').selectedIndex]
  const y=floor(x,z)
  if(y===null)throw Error('Yürüyüş başlangıcı kapalı')
  cam.position.set(x,y+1.7,z);yaw=angle;pitch=tilt
  cam.rotation.set(pitch,yaw,0,'YXZ');invalidate()
 }
 $('#walkPlace').onchange=place
 function stop(){keys.clear();held.clear();drag=null;last=0}
 window.addEventListener('blur',stop)
 window.addEventListener('keyup',e=>keys.delete(e.code))
 canvas.addEventListener('pointerdown',e=>{
  if(!active)return
  canvas.setPointerCapture(e.pointerId);drag=e
 })
 canvas.addEventListener('pointermove',e=>{
  if(!active||drag?.pointerId!==e.pointerId)return
  yaw-=(e.clientX-drag.clientX)*.004
  pitch=Math.max(-1.45,Math.min(1.48,pitch-(e.clientY-drag.clientY)*.004))
  drag=e;invalidate()
 })
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 for(const b of document.querySelectorAll('[data-step]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.step);invalidate()}
  b.onlostpointercapture=e=>held.delete(e.pointerId)
 }
 $('#endWalk').onclick=exit
 return {
  get active(){return active},
  open(){
   floor??=ground(geometry)
   active=true;document.body.classList.add('walking')
   cam.near=.12;cam.fov=72;cam.updateProjectionMatrix();place()
  },
  close(){
   active=false;stop();document.body.classList.remove('walking')
   cam.near=1;cam.fov=38;cam.updateProjectionMatrix()
  },
  key(e){
   if(e.key==='Escape')return exit()
   if(e.target.tagName==='SELECT'&&e.code.startsWith('Arrow'))return
   if(!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return
   e.preventDefault();keys.add(e.code);invalidate()
  },
  draw(){
   const now=performance.now(),dt=Math.min(.08,(now-last)/1000);last=now
   const all=new Set([...keys,...held.values()])
   const forward=Number(all.has('KeyW')||all.has('ArrowUp'))-Number(all.has('KeyS')||all.has('ArrowDown'))
   const side=Number(all.has('KeyD'))-Number(all.has('KeyA'))
   yaw+=dt*1.6*(Number(all.has('ArrowLeft'))-Number(all.has('ArrowRight')))
   const step=dt*2.6/Math.max(1,Math.hypot(forward,side)),p=cam.position
   const dx=step*(side*Math.cos(yaw)-forward*Math.sin(yaw)),dz=step*(-forward*Math.cos(yaw)-side*Math.sin(yaw))
   for(const [x,z] of [[dx,0],[0,dz]]){
    if(!x&&!z)continue
    const y=floor(p.x+x,p.z+z)
    if(y!==null&&Math.abs(y+1.7-p.y)<.85)p.set(p.x+x,y+1.7,p.z+z)
   }
   cam.rotation.set(pitch,yaw,0,'YXZ')
   $('#walkCoords').textContent=(41.001-p.z/111060).toFixed(6)+'° K · '+(29.109+p.x/84135).toFixed(6)+'° D'
   if(all.size)invalidate()
  }
 }
}
