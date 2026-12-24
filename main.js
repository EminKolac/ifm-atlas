import {wings} from './model/banks/halk-podium'
import {bases,baseLevels,sitePoint} from './model/banks/vakif-podium'
import {alignPhoto,viewerCameras} from './photo-camera'
import {decks,deckAt,section} from './model/bridges'
import {records} from './register'
import {canopy} from './canopy'
import {walking} from './walk'
import {loadMap} from './terrain'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {createIcons,Sun,Sunset,Moon,Info,Plus,Minus,Maximize,Tags,ChevronLeft,ChevronRight,Play,Pause,X,House,ScanLine,Layers,MapPinned,Footprints} from 'lucide'
import {city} from './city'
import {materials} from './facades'
const $=s=>document.querySelector(s)
const icons=()=>createIcons({icons:{Sun,Sunset,Moon,Info,Plus,Minus,Maximize,Tags,ChevronLeft,ChevronRight,Play,Pause,X,House,ScanLine,Layers,MapPinned,Footprints}})
icons()
for(const b of document.querySelectorAll('button'))b.title=b.ariaLabel
$('#info').onclick=()=>$('#about').showModal()
async function start(){
 const planCam=new T.OrthographicCamera(-1,1,1,-1,1,4000)
 let planZoom=1
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,1,9000)
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 $('#view').append(canvas)
 const controls=new OrbitControls(cam,canvas)
 controls.enablePan=false
 controls.minDistance=96;controls.maxDistance=1550;controls.maxPolarAngle=1.56
 const uni={evidence:{value:0},day:{value:0},night:{value:0}}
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
 float s=distance(d,normalize(vec3(.31,.016,-1.)));
 c+=vec3(.39,.25,.11)*(exp(-s*5.)+1.-smoothstep(.016,.018,s))*(1.-night)*(1.-day);
 gl_FragColor=vec4(c,1.);}`
 })))
 const [map,offices]=await Promise.all([loadMap(),fetch('./offices.json').then(r=>r.json())])
 map.towers.push(...offices)
 const [{pick:pickTower,geometry}]=await Promise.all([city(scene,map,uni),materials(uni),canopy(scene,map,uni)])
 const setRecord=records(map.towers)
 document.getElementById('recordButton').addEventListener('click',()=>tour(false))
 const sites=map.towers.map(t=>[t.short,t.x,t.z,t.h,t.name,t.externalPhoto?'Plandan çatı açıklığı · ≈ '+Math.round(t.span)+' m':t.derived?'Fotoğraf kotu · ≈ '+Math.round(t.h)+' m':t.h.toLocaleString('tr-TR')+' m',t.note])
 const credit=(key,anchor)=>{
  const [author,file,date]=map.photos[key]
  anchor.textContent=author+' · '+date+' · '+(key==='west'?'CC0':'CC BY-SA 4.0')+' ↗'
  anchor.href='https://commons.wikimedia.org/wiki/File:'+file
 }
 function showPhoto(key){
  $('#original').src='./photos/'+key+'.jpg'
  credit(key,$('#byline'))
  $('#original').alt=map.photos[key][1].replaceAll('_',' ')
  $('#photolist').value=key
  if(!$('#photo').open)$('#photo').showModal()
 }
 $('#photolist').onchange=e=>showPhoto(e.target.value)
 $('#picture').onclick=()=>{tour(false);if(external())return;showPhoto(nearbyPhoto||map.towers[index-1]?.photo||'west')}
 $('#photo').onclose=()=>$('#picture').focus()

 const pins=sites.map(([name,x,z,h],i)=>{
  let el=document.createElement('button');el.className='pin glass';el.textContent=name;el.onclick=()=>select(i+1)
  $('#view').append(el)
  return {el,p:new T.Vector3(x,h,z)}
 })
 const titles=['Kampüs panoraması',...sites.map(s=>s[4])]
 const dots=titles.map((title,i)=>{
  const b=document.createElement('button');b.title=b.ariaLabel=title;b.onclick=()=>select(i);$('#dots').append(b);return b
 })
 let documentary=true,nearbyPhoto=null
 let bridgeMode=false,planMode=false,index=0,labels=true,motion,timer,frame,ratio=1,last=0,slow=0
 const walk=walking(canvas,cam,geometry,map,invalidate,()=>{
  walk.close();select(index,false,true)
 })
 $('#walk').onclick=()=>{
  tour(false);motion=null
  if(planMode)select(0,false,true)
  if(uni.evidence.value)$('#evidence').click()
  controls.enabled=false;walk.open()
 }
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
  if(compare){
   renderer.setViewport(0,0,innerWidth,innerHeight)
   renderer.clear()
   const b=$('#match').getBoundingClientRect()
   renderer.setViewport(b.x,innerHeight-b.bottom,b.width,b.height)
   renderer.render(scene,photoCam)
   return
  }
  renderer.setViewport(0,0,innerWidth,innerHeight)
  if(walk.active){walk.draw();renderer.render(scene,cam);return}
  if(planMode){
   const aspect=innerWidth/innerHeight,vertical=aspect<1
   const half=Math.max(vertical?635:330,(vertical?235:560)/aspect)*planZoom
   Object.assign(planCam,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
   planCam.position.set(16,760,-41)
   planCam.up.set(vertical?-.71:.71,0,-.71)
   planCam.lookAt(16,0,-41)
   planCam.updateProjectionMatrix()
   renderer.render(scene,planCam)
  }else renderer.render(scene,cam)
  $('#north svg').style.transform='rotate('+(planMode?(innerWidth<innerHeight?Math.PI/4:-Math.PI/4):-controls.getAzimuthalAngle())+'rad)'
  const placed=[]
  const tools=document.querySelector("aside").getBoundingClientRect()
  // Photo marks use original image coordinates. 3D marks use projected roof centres.
  const west=[[490,145],[672,175],[572,198],[731,211]]
  const shot=$('#scenePhoto img')
  shot.classList.toggle('wide',shot.naturalWidth/shot.naturalHeight>innerWidth/innerHeight)
  const rect=shot.getBoundingClientRect()
  for(const {el,p} of pins){
   let a=p.clone().project(cam),x=(1+a.x)*innerWidth/2,y=(1-a.y)*innerHeight/2
   const i=pins.findIndex(a=>a.el===el)
   if(documentary&&west[i]){
    x=rect.x+rect.width*west[i][0]/960;y=rect.y+rect.height*west[i][1]/719
   }
   const gap=mobile()?95:120
   let lift=0
   const overlapsTools=()=>!documentary&&x+gap/2>tools.left&&y-lift-25>tools.top&&y-lift-64<tools.bottom
   while(lift<180&&(overlapsTools()||placed.some(([u,v])=>Math.abs(x-u)<gap&&Math.abs(y-lift-v)<46)))lift+=49
   el.style.setProperty('--lift',lift+'px')
   el.hidden=bridgeMode||(documentary&&!west[i])||(!documentary&&(i===4||i===6)&&placed.some(([u,v])=>Math.abs(x-u)<65&&v<y))||planMode||!labels||index!==0||a.z>1||x<48||x>innerWidth-48||y-lift<125||y>innerHeight-60||lift>=180
   if(!el.hidden){el.style.left=x+'px';el.style.top=y+'px';placed.push([x,y-lift])}
  }
 }
 function invalidate(){if(!frame)frame=requestAnimationFrame(draw)}
 function fly(to,b,instant=false){
  if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){
   motion=null;controls.target.copy(to);cam.position.copy(b);controls.update();invalidate()
  }else{motion={start:performance.now(),duration:950,from:controls.target.clone(),to,a:new T.Spherical().setFromVector3(cam.position.clone().sub(controls.target)),b:new T.Spherical().setFromVector3(b.clone().sub(to))};invalidate()}
 }
 function external(){
  const url=map.towers[index-1]?.externalPhoto
  if(url)window.open(url,'_blank','noopener')
  return !!url
 }
 function select(i,automatic=false,instant=false){
  if(!automatic)tour(false)
  bridgeMode=false;nearbyPhoto=null
  $('#heightSource').textContent='Yükseklik kaydı ↗'
  planMode=false;controls.enabled=!documentary
  $('#plan').ariaPressed='false'
  $('#plan span').textContent='Vaziyet planı'
  $('#readout').hidden=true;$('#picture').hidden=false
  index=(i+titles.length)%titles.length
  const local=map.towers[index-1]
  if(local?.externalPhoto&&documentary){
   documentary=false;controls.enabled=true
   document.body.classList.remove('documentary')
   $('#photos').ariaPressed='false';$('#model').ariaPressed='true'
  }
  controls.minDistance=local?.externalPhoto?24:96
  $('#picture img').hidden=!!local?.externalPhoto
  $('#compare').hidden=!!local?.externalPhoto
  const s=sites[index-1],small=mobile()
  const to=s?new T.Vector3(s[1],local.base!=null?local.base+.48*local.span:s[3]*.49,s[2]):new T.Vector3(small?108:75,small?149:166,-28)
  if(small&&local?.externalPhoto)to.add(new T.Vector3(-5,0,1))
  const offset=local?.externalPhoto?vector(small?145:74,small?-2.73:local.az,.19):s?vector(s[3]*(map.towers[index-1].derived?(small?3.05:2.35):(small?2.36:1.88)),map.towers[index-1].az,.25):vector(small?1260:830,-.64,.218)
  fly(to,to.clone().add(offset),instant||documentary)
  const key=map.towers[index-1]?.photo||'west'
  const img=$('#scenePhoto img')
  img.onload=invalidate
  if(documentary){
   img.src="./photos/"+key+".jpg"
   img.parentElement.classList.toggle('selected',!!s)
   img.parentElement.style.setProperty('--plate','url("'+img.src+'")')
  }
  img.alt=titles[index]
  img.style.setProperty('--focus',map.towers[index-1]?.focus??(['68%','50%','84%','26%','25%','10%','50%','81%'])[index])
  credit(key,$('#attribution'))
  $('h1').textContent=titles[index]
  $('#eyebrow').textContent=s?s[5]:(documentary?'İstanbul · Batı görünümü':'3B görselleştirme · İstanbul')
  $('#detail').textContent=s?s[6]:''
  setRecord(index)
  $('#heightSource').hidden=!s||!!map.towers[index-1]?.derived
  if(s&&!map.towers[index-1].derived)$('#heightSource').href='https://www.skyscrapercenter.com/building/'+map.towers[index-1].link
  $('#picture img').src='./photos/'+(map.towers[index-1]?.photo||'west')+'.jpg'
  $('#picture span').textContent=local?.externalPhoto?'Cephe fotoğrafları ↗':s?'Cephe fotoğrafı':'Fotoğraf arşivi'
  $('#picture').setAttribute('aria-label',$('#picture span').textContent)
  $('#home').hidden=!index
  dots.forEach((b,j)=>b.classList.toggle('active',j===index))
 }
 function inspectNearby(b,instant=false){
  const from=controls.target.clone(),position=cam.position.clone()
  if(documentary)mode(false)
  select(0,false,true)
  if(!instant){controls.target.copy(from);cam.position.copy(position)}
  bridgeMode=true
  const avg=fn=>b.ring.reduce((sum,p)=>sum+fn(...p),0)/b.ring.length
  const x=avg(x=>x),z=avg((x,z)=>z),y=avg(map.elevation)
  nearbyPhoto=b.way===399341138?'palladium':b.way===462300705?'gold':null
  const angle=nearbyPhoto==='palladium'?.79:nearbyPhoto==='gold'?.18:Math.atan2(x,z)
  const target=new T.Vector3(x,y+b.height*(mobile()?.34:.46),z)
  controls.minDistance=12
  const width=Math.max(...b.ring.map(([u,v])=>Math.hypot(u-x,v-z)))*2
  const distance=Math.max(width*(mobile()?3.8:1.55),b.height*(mobile()?3.2:2.5))
  fly(target,target.clone().add(vector(distance,angle,b.height<30?.55:.29)),instant)
  $('#eyebrow').textContent='Çevre yapısı · '+b.height+' m'+(b.levels?' · '+b.levels+' kat':'')
  $('h1').textContent=b.name||'OSM '+b.way
  $('#detail').textContent=nearbyPhoto==='gold'?'Güney cephesi, açıklıklar ve çatı kademeleri 2020 fotoğrafından yorumlandı.':nearbyPhoto==='palladium'?'İki cephe 2021 fotoğrafından uyarlandı. Fotoğrafta çatı kesiliyor.':'Bina sınırı ve kayıtlı yükseklik gösteriliyor. Cephe ayrıntıları doğrulanmadı.'
  $('#heightSource').hidden=false
  $('#heightSource').href=b.check||'https://www.openstreetmap.org/way/'+b.way
  $('#picture').hidden=!nearbyPhoto;$('#compare').hidden=true;$('#home').hidden=false
  if(nearbyPhoto){
   $('#picture img').src='./photos/'+nearbyPhoto+'.jpg'
   $('#picture span').textContent='Cephe fotoğrafı'
   $('#picture').setAttribute('aria-label','Cephe fotoğrafı')
  }
  dots[0].classList.remove('active')
  invalidate()
 }
 for(const b of [...map.buildings.values()].sort((a,b)=>b.height-a.height)){
  const a=document.createElement('a')
  a.href='?way='+b.way
  a.textContent=(b.name||'OSM '+b.way)+' · '+b.height+' m'
  a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   $('#about').close()
   inspectNearby(b)
  }
  $('#surroundings').append(document.createElement('br'),a)
 }
 function inspectBridge(deck,instant=false){
  const from=controls.target.clone(),position=cam.position.clone()
  if(documentary)mode(false)
  select(0,false,true)
  if(!instant){controls.target.copy(from);cam.position.copy(position)}
  bridgeMode=true
  const {span,width,at,mid,laneCount,foot}=section(deck,map)
  const [x,z]=mid(.5),to=new T.Vector3(x,at(.5).y,z)
  const [a,b]=mid(0),[c,d]=mid(1)
  controls.minDistance=12
  const angle=Math.atan2(c-a,d-b)
  const radius=Math.max(45,span*(mobile()?1.6:1.08),width*2)
  fly(to,to.clone().add(vector(radius,angle-Math.PI+(mobile()?.18:1.05),mobile()?.64:.39)),instant)
  $('#eyebrow').textContent='Köprü · OSM '+deck.id
  $('h1').textContent=deck.name||(foot?'Yaya köprüsü':'Köprü tabliyesi')
  const lanes=laneCount?' · '+laneCount+' şerit':''
  $('#detail').textContent='Haritada ≈ '+Math.round(span)+' m uzunluk, ortada ≈ '+width.toFixed(1).replace('.',',')+' m genişlik'+lanes+'. Kot yüzey verisinden türetildi. Geçiş yüksekliği bilinmiyor.'
  $('#heightSource').hidden=false
  $('#heightSource').textContent='Köprü sınırı ↗'
  $('#heightSource').href='https://www.openstreetmap.org/way/'+deck.id
  $('#picture').hidden=true;$('#compare').hidden=true;$('#home').hidden=false
  dots[0].classList.remove('active')
  invalidate()
 }
 for(const a of document.querySelectorAll('#crossings a')){
  a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   $('#about').close()
   inspectBridge(decks.find(d=>d.id===Number(new URL(a.href).searchParams.get('way'))))
  }
 }
 function tour(on){
  clearInterval(timer);timer=on?setInterval(()=>select(index+1,true),6000):null
  $('#play').innerHTML=on?'<i data-lucide="pause"></i> Durdur':'<i data-lucide="play"></i> Tura başla';icons()
 }
 function mode(on){
  documentary=on
  document.body.classList.toggle('documentary',on)
  $('#photos').ariaPressed=String(on);$('#model').ariaPressed=String(!on)
  if(on&&uni.evidence.value)$('#evidence').click()
  select(index,false,true)
 }
 $('#model').onclick=()=>mode(false)
 $('#photos').onclick=()=>{if(!external())mode(true)}
 $('#plan').onclick=()=>{
  if(documentary)mode(false)
  const open=!planMode
  select(0,false,open)
  if(!open)return
  planMode=true;planZoom=1;controls.enabled=false
  $('#plan').ariaPressed='true'
  $('#plan span').textContent='Panorama'
  invalidate()
  $('#eyebrow').textContent='SP Architects · Yerleşim'
  $('h1').textContent='Kampüs planı'
  $('#readout').hidden=false;$('#picture').hidden=true
  $('#readout').textContent='Yüzey verisi için haritada bir noktaya dokun.'
 }
 $('#play').onclick=()=>{tour(!timer);if(timer)select(index+1,true)}
 $('#prev').onclick=()=>select(index-1);$('#next').onclick=()=>select(index+1);$('#home').onclick=()=>select(0)
 $('#labels').onclick=()=>{labels=!labels;$('#labels').ariaPressed=String(labels);if(index)select(0);invalidate()}
 $('#north').onclick=()=>{if(planMode)select(0,false,true);tour(false);fly(controls.target.clone(),controls.target.clone().add(vector(controls.getDistance(),0,.48)))}
 for(let id of ['plus','minus'])$('#'+id).onclick=()=>{
  if(planMode){planZoom=Math.max(.4,Math.min(2,planZoom*(id==='plus'?.8:1.25)));invalidate();return}
  tour(false);let p=controls.target.clone()
  fly(p,cam.position.clone().sub(p).multiplyScalar(id==='plus'?.75:1.33).add(p))
 }
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 if(!document.fullscreenEnabled)$('#full').hidden=true
 for(let b of document.querySelectorAll('[data-l]'))b.onclick=()=>{
  $('#time .on').classList.remove('on');b.classList.add('on')
  for(let k of ["night","day"])uni[k].value=Number(k===b.dataset.l)
  invalidate()
 }
 controls.addEventListener('change',invalidate)
 controls.addEventListener('start',()=>{motion=null;if(timer)tour(false)})
 let down
 canvas.onpointerdown=e=>down=[e.clientX,e.clientY]
 canvas.onpointerup=e=>{
  if(walk.active||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
  let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},planMode?planCam:cam)
  if(planMode){
   const p=new T.Vector3()
   if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p)||Math.max(Math.abs(p.x),Math.abs(p.z))>1999)return
   const height=map.dem[(80+Math.round(p.z/25))*161+80+Math.round(p.x/25)]/10
   const ndvi=map.cover[(200+Math.round(p.z/10))*401+200+Math.round(p.x/10)]/255
   function contains(poly){
    let inside=false
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
     const [x,z]=poly[i],[u,v]=poly[j]
     if((z>p.z)!==(v>p.z)&&p.x<(u-x)*(p.z-z)/(v-z)+x)inside=!inside
    }
    return inside
   }
   const block=map.blocks.find(b=>contains(b[2]))
   let detail=''
   const office=offices.find(o=>contains(o.envelope))
   const bridge=deckAt(p)
   if(bridge)detail=(bridge.name||'Köprü')+' · OSM '+bridge.id+' · geçiş yüksekliği bilinmiyor | '
   else if(office?.externalPhoto)detail=office.name+' · Çatı açıklığı ≈ '+Math.round(office.span)+' m | '
   else if(office)detail=office.short+' · Fotoğraf kotu ≈ '+Math.round(office.h)+' m | '
   else if(block&&map.buildings.has(block[0])){
    const b=map.buildings.get(block[0])
    detail=(b.name||'OSM '+b.way)+' · '+b.height+' m | '
   }else if(block){
    const [id,h,,levels]=block,t=map.towers.find(t=>t.osm===id)
    detail=(t?t.short+' · '+t.h+' m':'OSM '+id+' · '+(h?h+' m':(Number(levels)>0?levels+' kat · ':'')+'yükseklik kaydı yok'))+' | '
   }else if(map.context.some(b=>contains(b[1])))detail='Microsoft · yükseklik kaydı yok | '
   $('#readout').textContent=detail+(41.001-p.z/111060).toFixed(5)+'° K · '+(29.109+p.x/84135).toFixed(5)+'° D · DSM '+height.toFixed(1)+' m · NDVI '+ndvi.toFixed(2)
   return
  }
  const hit=pickTower(ray)
  if(typeof hit==='object'){
   if(hit.nearby)return inspectNearby(hit.nearby)
   if(hit.base!=null)return showBase(hit.base)
   const deck=deckAt(hit)
   if(deck)inspectBridge(deck)
  }else if(hit>=0)select(hit+1)
 }
 const cameraFiles=await Promise.all(viewerCameras.map(async name=>(await fetch('./'+name+'.json')).json()))
 // Use exactly the original observations for the same levels as pack.mjs.
 const construction=Object.assign({},cameraFiles[0],cameraFiles[1])
 const cams=Object.assign({},...cameraFiles)
 for(const key of ['east','ziraat','north'])cams[key+'-original']={...construction[key],photo:key}
 const [closeups,halkDetail]=await Promise.all(['full-frame','halk-detail'].map(name=>fetch('./'+name+'.json').then(r=>r.json())))
 cams['dogu-wing']={...cams.dogu,photo:'dogu',crop:[700,388,260,720]}
 cams['vakif-wing']={...cams.vakif,photo:'vakif',crop:[742,376,218,864]}
 cams['east-halk']=halkDetail
 cams['north-halk']={...cams.north,photo:'north',crop:[95,390,242,508]}
 for(const [name,view] of Object.entries(closeups))cams[name+'-base']=view
 let compare=false
 const photoCam=new T.PerspectiveCamera(38,1,1,9000)
 function match(){
  const id=$('#angle').value,view=cams[id],{size:[fullW,fullH]}=view
  const [left,top,w,h]=view.crop||[0,0,fullW,fullH]
  const key=view.photo||id
  $('#alignment').textContent=id==='south-roof'?'Çatı hizası · Alt katlar kayabilir':id.endsWith('-wing')?'Saçaklı ofis · Yaklaşık cephe hizası':view.crop?'Halkbank B · Yaklaşık cephe hizası':id.endsWith('-original')?'İlk kamera · baza ve kat hizası':view.photo?'Deneysel · eksen ölçekleri farklı':'Yaklaşık kamera eşleşmesi'
  credit(key,$("#credit"))
  const scale=Math.min((innerWidth-24)/w,(innerHeight-162)/h)
  Object.assign($('#match').style,{width:w*scale+'px',height:h*scale+'px'})
  const img=$('#reference')
  Object.assign(img.style,{width:100*fullW/w+'%',height:100*fullH/h+'%',left:-100*left/w+'%',top:-100*top/h+'%'})
  img.src='./photos/'+key+'.jpg'
  alignPhoto(photoCam,view)
  invalidate()
 }
 $('#angle').onchange=match
 $('#slider').oninput=e=>$('#match').style.setProperty('--split',e.target.value+'%')
 function toggleCompare(on,initial){
  compare=on;motion=null;tour(false);controls.enabled=!on&&!planMode&&!documentary
  document.body.classList.toggle('compare',on)
  if(on){
   $('#angle').value=initial||map.towers[index-1]?.camera||'south'
   if(uni.evidence.value)$('#evidence').click()
   match()
  }
  invalidate()
 }
 $('#compare').onclick=()=>toggleCompare(true)
 $('#leave').onclick=()=>toggleCompare(false)
 $('#evidence').onclick=()=>{
  uni.evidence.value=1-uni.evidence.value
  $('#legend').hidden=!uni.evidence.value
  $('#evidence').ariaPressed=String(!!uni.evidence.value)
  invalidate()
 }
 window.onkeydown=e=>{if(walk.active)return walk.key(e);if(compare){if(e.key==='Escape')toggleCompare(false);return}if(!document.querySelector('dialog[open]')){if(e.key==='ArrowRight')select(index+1);if(e.key==='ArrowLeft')select(index-1);if(e.key==='Escape')select(0)}}
 window.onresize=()=>{
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  ratio=Math.min(devicePixelRatio,1.65);renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight);if(compare)match();invalidate()
 }
 function showWing(i,j){
  const {ring,roof}=wings(map,i,construction)[j]
  const [a,b]=i===4?[ring[2],ring[3]]:[ring[0],ring[1]]
  const target=new T.Vector3((a[0]+b[0])/2,roof*.54,(a[1]+b[1])/2)
  const angle=i===4?1.92:j===0?-1.69:-.21
  const eye=target.clone().add(vector(mobile()?133:101,angle,i===4?.38:.27))
  select(i+1,false,true)
  fly(target,eye,true)
  $('#eyebrow').textContent='Podyum · Fotoğraftan hesaplanan kot'
  $('#detail').textContent='Kanat üstü ≈ '+Math.round(roof)+' m. Örtülü bölümler ve kat yükseklikleri doğrulanmadı.'
 }
 function showBase(i,instant=false){
  const [l,,r,b]=bases[i-5].deck
  tour(false);motion=null
  const [x,z]=sitePoint([mobile()?(i===5?302:840):(l+r)/2,b],map.plan.transform)
  const [slab,roof]=baseLevels(i,map.plan.transform,construction)
  const target=new T.Vector3(x,slab,z)
  const eye=target.clone().add(vector(mobile()?152:123,i===5?.28:1.14,.13))
  select(i+1,false,true)
  fly(target,eye,instant)
  $('#eyebrow').textContent='Baza · Fotoğraftan çıkarılan kotlar'
  $('#detail').textContent='Platform ≈ '+Math.round(slab)+' m · Cam blok üstü ≈ '+Math.round(roof)+' m. Kat yükseklikleri doğrulanmadı.'
 }
 const params=new URLSearchParams(location.search)
 if(params.has('way'))index=map.towers.findIndex(t=>t.osm===Number(params.get('way')))+1
 const deck=decks.find(d=>d.id===Number(params.get('way')))
 window.onresize();mode(!deck&&params.has('photo'))
 const nearby=map.buildings.get(Number(params.get('way')))
 if(nearby)inspectNearby(nearby,true)
 else if(deck)inspectBridge(deck,true)
 else if(!documentary&&params.get('base')==='1'&&[6,7].includes(index))showBase(index-1,true)
 const wing=Number(params.get('wing'))
 if(!documentary&&((index===4&&[1,2].includes(wing))||(index===5&&wing===1)))showWing(index-1,wing-1)
 const startAt=Number(params.get('walk'))
 if(!params.has('way')&&!params.has('photo')&&Number.isInteger(startAt)&&startAt>0&&startAt<=$('#walkPlace').length){
  $('#walkPlace').selectedIndex=startAt-1
  $('#walk').click()
 }
 const angle=params.get('compare')
 if(!walk.active&&!deck&&!documentary&&!$('#compare').hidden&&[...$('#angle').options].some(o=>o.value===angle)){
  toggleCompare(true,angle)
 }
 $('#loading').hidden=true
}
start().catch(e=>{console.error(e);$('#loading').textContent='3B görünüm açılamadı. WebGL 2 desteğini ve bağlantınızı kontrol edin.'})
