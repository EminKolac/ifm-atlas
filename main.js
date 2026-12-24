import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {createIcons,Sun,Sunset,Moon,Info,Plus,Minus,Maximize,Tags,ChevronLeft,ChevronRight,Play,Pause,X,House} from 'lucide'
import {city,sites} from './city'
const $=s=>document.querySelector(s)
const icons=()=>createIcons({icons:{Sun,Sunset,Moon,Info,Plus,Minus,Maximize,Tags,ChevronLeft,ChevronRight,Play,Pause,X,House}})
icons()
for(const b of document.querySelectorAll('button'))b.title=b.ariaLabel
$('#info').onclick=()=>$('dialog').showModal()
async function start(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,1,9000)
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 $('#view').append(canvas)
 const controls=new OrbitControls(cam,canvas)
 controls.enablePan=false
 controls.minDistance=96;controls.maxDistance=1550;controls.maxPolarAngle=1.56
 const uni={day:{value:0},night:{value:0}}
 scene.add(new T.Mesh(new T.SphereGeometry(7000,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:uni,vertexShader:`
 varying vec3 D;void main(){D=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 D;uniform float day,night;
 void main(){
 vec3 d=normalize(D);
 float h=smoothstep(-.01,.245,d.y);
 vec3 a=mix(mix(vec3(.97,.74,.62),vec3(.8,.89,.94),day),vec3(.1,.15,.27),night);
 vec3 b=mix(mix(vec3(.16,.34,.56),vec3(.22,.57,.89),day),vec3(.009,.024,.08),night);
 vec3 c=mix(a,b,pow(h,.58));
 float s=distance(d,normalize(vec3(.36,.024,-1.)));
 c+=vec3(.39,.25,.11)*(exp(-s*5.)+1.-smoothstep(.016,.018,s))*(1.-night)*(1.-day);
 gl_FragColor=vec4(c,1.);}`
 })))
 const targets=city(scene,await (await fetch('./map.json')).json(),uni)
 const pins=sites.map(([name,x,z,h],i)=>{
  let el=document.createElement('button');el.className='pin glass';el.textContent=name;el.onclick=()=>select(i+1)
  $('#view').append(el)
  return {el,p:new T.Vector3(x,h,z)}
 })
 const titles=['Kampüs panoraması',...sites.map(s=>s[4])]
 const dots=titles.map((title,i)=>{
  const b=document.createElement('button');b.title=b.ariaLabel=title;b.onclick=()=>select(i);$('#dots').append(b);return b
 })
 let index=0,labels=true,motion,timer,frame,ratio=1,last=0,slow=0
 const mobile=()=>innerWidth<721
 const vector=(r,a,e)=>new T.Vector3().setFromSphericalCoords(r,Math.PI/2-e,a)
 function draw(){
  frame=0
  if(motion){
   let t=Math.min(1,(performance.now()-motion.start)/motion.duration),f=t*t*(3-2*t)
   controls.target.lerpVectors(motion.from,motion.to,f)
   const a=motion.a,b=motion.b
   const angle=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta))
   cam.position.setFromSphericalCoords(T.MathUtils.lerp(a.radius,b.radius,f),T.MathUtils.lerp(a.phi,b.phi,f),a.theta+angle*f).add(controls.target)
   if(t===1)motion=null
   controls.update()
   if(motion)invalidate()
  }
  let now=performance.now()
  if(now-last>45&&now-last<250&&ratio>.8&&++slow>6){
   ratio=Math.max(.8,ratio*.8);renderer.setPixelRatio(ratio);slow=0
  }
  last=now
  renderer.render(scene,cam)
  $('#north svg').style.transform='rotate('+(-controls.getAzimuthalAngle())+'rad)'
  const placed=[]
  for(const {el,p} of pins){
   let a=p.clone().project(cam),x=(1+a.x)*innerWidth/2,y=(1-a.y)*innerHeight/2
   const gap=mobile()?92:124
   let lift=0
   while(lift<180&&placed.some(([u,v])=>Math.abs(x-u)<gap&&Math.abs(y-lift-v)<46))lift+=49
   el.style.setProperty('--lift',lift+'px')
   el.hidden=!labels||index!==0||a.z>1||x<48||x>innerWidth-48||y-lift<125||y>innerHeight-60||lift>=180
   if(!el.hidden){el.style.left=x+'px';el.style.top=y+'px';placed.push([x,y-lift])}
  }
 }
 function invalidate(){if(!frame)frame=requestAnimationFrame(draw)}
 function fly(to,b,instant=false){
  if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){
   motion=null;controls.target.copy(to);cam.position.copy(b);controls.update();invalidate()
  }else{motion={start:performance.now(),duration:950,from:controls.target.clone(),to,a:new T.Spherical().setFromVector3(cam.position.clone().sub(controls.target)),b:new T.Spherical().setFromVector3(b.clone().sub(to))};invalidate()}
 }
 function select(i,automatic=false,instant=false){
  if(!automatic)tour(false)
  index=(i+titles.length)%titles.length
  const s=sites[index-1],small=mobile()
  const to=s?new T.Vector3(s[1],s[3]*.49,s[2]):new T.Vector3(75,small?130:166,-28)
  const offset=s?vector(s[3]*(small?2.36:1.88),[.9,-1.65,-.47,1.33][index-1],.25):vector(small?1080:830,-.685,.214)
  fly(to,to.clone().add(offset),instant)
  $('h1').textContent=titles[index]
  $('#eyebrow').textContent=s?s[5]:'İstanbul · Türkiye'
  $('#detail').textContent=s?s[6]:''
  $('#home').hidden=!index
  dots.forEach((b,j)=>b.classList.toggle('active',j===index))
 }
 function tour(on){
  clearInterval(timer);timer=on?setInterval(()=>select(index+1,true),6000):null
  $('#play').innerHTML=on?'<i data-lucide="pause"></i> Durdur':'<i data-lucide="play"></i> Tura başla';icons()
 }
 $('#play').onclick=()=>{tour(!timer);if(timer)select(index+1,true)}
 $('#prev').onclick=()=>select(index-1);$('#next').onclick=()=>select(index+1);$('#home').onclick=()=>select(0)
 $('#labels').onclick=()=>{labels=!labels;$('#labels').ariaPressed=String(labels);if(index)select(0);invalidate()}
 $('#north').onclick=()=>{tour(false);fly(controls.target.clone(),controls.target.clone().add(vector(controls.getDistance(),0,.48)))}
 for(let id of ['plus','minus'])$('#'+id).onclick=()=>{
  tour(false);let p=controls.target.clone()
  fly(p,cam.position.clone().sub(p).multiplyScalar(id==='plus'?.75:1.33).add(p))
 }
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 if(!document.fullscreenEnabled)$('#full').hidden=true
 for(let b of document.querySelectorAll('[data-l]'))b.onclick=()=>{
  $('#time .on').classList.remove('on');b.classList.add('on')
  for(let k in uni)uni[k].value=Number(k===b.dataset.l)
  invalidate()
 }
 controls.addEventListener('change',invalidate)
 controls.addEventListener('start',()=>{motion=null;if(timer)tour(false)})
 let down
 canvas.onpointerdown=e=>down=[e.clientX,e.clientY]
 canvas.onpointerup=e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
  let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
  let best=Infinity,hit
  for(let [x,z,h,id] of targets){
   let p=ray.ray.intersectBox(new T.Box3(new T.Vector3(x-23,0,z-23),new T.Vector3(x+23,h,z+23)),new T.Vector3())
   if(p&&p.distanceTo(cam.position)<best){best=p.distanceTo(cam.position);hit=id}
  }
  if(hit!=null)select(hit+1)
 }
 window.onkeydown=e=>{if(!$('dialog').open){if(e.key==='ArrowRight')select(index+1);if(e.key==='ArrowLeft')select(index-1);if(e.key==='Escape')select(0)}}
 window.onresize=()=>{
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  ratio=Math.min(devicePixelRatio,1.65);renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight);invalidate()
 }
 window.onresize();select(0,false,true);$('#loading').hidden=true
}
start().catch(e=>{console.error(e);$('#loading').textContent='3B görünüm açılamadı. WebGL 2 desteğini ve bağlantınızı kontrol edin.'})
