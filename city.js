import * as T from 'three'

// Approximate missing tower positions and upper floors within the OSM podiums.
export const sites=[
 ['Merkez Bankası',142,-106,354,'TCMB Kulesi','354 m','Yeşil taç ve ince tepe kulesi, kampüsün en yüksek yapısını uzaktan tanıtır.'],
 ['Ziraat Bankası',-36,12,219,'Ziraat Kuleleri','219 / 193 m','Yuvarlatılmış köşeleriyle öne çıkan iki kule, ortak bir podyumla birbirine bağlanır.'],
 ['Halkbank',51,104,208,'Halkbank Kuleleri','208 / 156 m','Mavi cam yüzeylerin önündeki dikey kanatlar, kulelerin cephelerini dar şeritlere ayırır.'],
 ['VakıfBank',159,121,221,'VakıfBank Kuleleri','221 / 152 m','Çapraz cephe çizgileri, ikiz kulelerin silüetini kampüsün doğu ucunda belirginleştirir.']
]
export function city(scene,map,uni){
 let seed=1981
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const {sin,cos,PI,hypot}=Math
 const pos=[],uv=[],kind=[],indices=[]
 function v([x,z],y,u,w,k){pos.push(x,y,z);uv.push(u,w);kind.push(k)}
 function quad(a,b,c,d,y,h,k,l=1,t=1,u=0,w=0){
  let n=kind.length
  v(a,y,u,w,k);v(b,y,l+u,w,k);v(c,h,l+u,t+w,k);v(d,h,u,t+w,k)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 function fill(p,y,k){
  let n=kind.length
  for(const a of p)v(a,y,a[0],a[1],k)
  for(const f of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[]))indices.push(...f.map(i=>n+i))
 }
 function ring(x,z,rx,rz,count=4,r=0){
  return Array.from({length:count},(_,i)=>{
   let a=i*2*PI/count,b=rx*cos(a),c=rz*sin(a)
   return [x+b*cos(r)-c*sin(r),z+c*cos(r)+b*sin(r)]
  })
 }
 function prism(p,y,h,k,q=p,roof=6){
  let u=0
  p.forEach((a,i)=>{
   let j=(i+1)%p.length,b=p[j],l=hypot(a[0]-b[0],a[1]-b[1])
   quad(a,b,q[j],q[i],y,h,k,l,h-y,u,y);u+=l
  })
  if(roof)fill(q,h,roof)
 }
 function line(a,b,w,y,k){
  let x=b[0]-a[0],z=b[1]-a[1],l=hypot(x,z)
  if(!l)return
  let dx=z*w/l/2,dz=-x*w/l/2
  quad([a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz],[b[0]-dx,b[1]-dz],[a[0]-dx,a[1]-dz],y,y,k,l,w)
 }
 const ground=[[-6000,-6000],[6000,-6000],[6000,6000],[-6000,6000]]
 fill(ground,-.25,7)
 const trees=[]
 for(const poly of map.green){
  fill(poly,0,8)
  let [a,b]=poly[0]
  for(let i=1;i<poly.length-1;i++){
   let [x,z]=poly[i],[X,Z]=poly[i+1]
   let area=Math.abs((x-a)*(Z-b)-(X-a)*(z-b))/2
   for(let j=0;j<Math.min(30,area/150);j++){
    let s=rand(),t=rand()*(1-s)
    trees.push([a+(x-a)*s+(X-a)*t,b+(z-b)*s+(Z-b)*t])
   }
  }
 }
 for(let [w,bridge,p] of map.roads){
  let y=bridge?2.2:.2+w*.01
  for(let i=1;i<p.length;i++){
   let a=p[i-1],b=p[i]
   line(a,b,w,y,w<3?10:9)
   if(w>5){
    let l=hypot(a[0]-b[0],a[1]-b[1])
    for(let j=0;j<l;j+=22){
     let t=j/l,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t
     if(rand()<.5)trees.push([x+(a[1]-b[1])/l*(w*.5+3),z+(b[0]-a[0])/l*(w*.5+3)])
    }
   }
  }
 }
 for(let [x,z] of trees){
  if(hypot(x,z)>900)continue
  let h=3+rand()*6
  prism(ring(x,z,h*.42,h*.42,5),h*.28,h,8,ring(x,z,h*.12,h*.12,5),8)
 }
 // Distant silhouettes beyond the data boundary
 for(let i=0;i<6700;i++){
  let x=rand()*6400-3200,z=rand()*6400-3200
  if(Math.max(Math.abs(x),Math.abs(z))<1080)continue
  let h=10+rand()**6*66+22*(1+sin(x*.005)*cos(z*.004))
  prism(ring(x,z,15+rand()*16,22),0,h,0)
 }
 const special=new Map([[1132948418,[219,1]],[1132948419,[193,1]],[883278828,[208,2]],[922036226,[152,3]],[922036225,[221,3]],[1238012472,[354,4]]])
 const podiums=new Set([1312251978,1312252000,1312252006,1312251981,922036227,1303755061,883278829,1312252001])
 const low={883278832:60,883278833:67,1312247160:86,1312251998:102,1312251999:114,922036232:96,922036229:81,922036228:30,1238012473:50,1312251982:48}
 const targets=[]
 function tower(p,h,k,id){
  let x=0,z=0
  for(let [a,b] of p){x+=a/p.length;z+=b/p.length}
  const scale=s=>p.map(([a,b])=>[x+(a-x)*s,z+(b-z)*s])
  let top=k===4?h-68:h-7
  targets.push([x,z,h,id])
  prism(p,0,top,k)
  prism(scale(1.012),top,top+1,5)
  prism(scale(.988),top+1,top+7,k===4?12:5)
  if(k===4){
   for(let i=0;i<8;i++){
    let a=1.04-i*.114
    prism(scale(a),293+i*5.6,298.6+i*5.6,12,scale(a-.126),12)
   }
   for(let i=0;i<4;i++){
    let a=i*PI/2,b=x+cos(a)*33,c=z+sin(a)*33
    prism(ring(b,c,4,4,8),0,60,5)
    prism(ring(b,c,4,4,8),60,75,12,ring(b,c,.3,.3,8))
   }
   for(let y of [65,69,245,249,280,284,288])prism(scale(1.022),y,y+1.2,5,scale(1.022),0)
   prism(ring(x,z,2,2,8),337,354,5,ring(x,z,.2,.2,8))
  }else prism(scale(.73),top+7,h+2,6)
  for(let i=0;i<p.length;i++){
   let a=p[i],b=p[(i+1)%p.length],l=hypot(a[0]-b[0],a[1]-b[1])
   let count=k===1?1:k===2?Math.ceil(l/6):k===4?Math.ceil(l/6):1
   for(let j=0;j<count;j++){
    let t=j/count,r=k===1?.26:k===2?1.05:.68
    prism(ring(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,r,r),0,top+6,5)
   }
  }
 }
 for(let [id,h,p] of map.blocks){
  if(special.has(id)){let [a,k]=special.get(id);tower(p,a,k,[0,1,2,3,0][k]);continue}
  let base=podiums.has(id),height=base?19:low[id]||h||5+rand()**2*22
  prism(p,0,height,base?11:low[id]?2:0)
  if(low[id]||base)prism(p,height,height+1.4,5)
 }
 tower(ring(107,166,31,31),156,2,2)
 // Two rows of planted terraces on the southwest podium.
 for(let i=0;i<28;i++){
  const x=-40+i*4,z=74+i*4
  for(let j of [0,1]){
   const a=x+j*9,b=z-j*9
   if(hypot(a-51,b-104)<37)continue
   prism(ring(a,b,2.8,2.8,6),19,23+rand()*3,8,ring(a,b,1,1,6),8)
  }
 }
 let geo=new T.BufferGeometry()
 for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['kind',kind,1]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size))
 geo.setIndex(indices)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni,vertexShader:`
 attribute float kind;
 varying vec3 P; varying vec2 U; varying float K;
 void main(){P=position;U=uv;K=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 P; varying vec2 U; varying float K;
 uniform float night,day;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 void main(){
 int k=int(K+.5);
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(P-cameraPosition);
 vec3 r=reflect(eye,n);
 float d=distance(P,cameraPosition);
 float light=max(dot(n,normalize(vec3(-.84,.48,-.35))),0.);
 float ao=smoothstep(0.,100.,P.y);
 vec3 warm=vec3(1.,.68,.33);
 vec3 c=vec3(.28,.34,.39);
 float ambient=1.-.62*night+.24*day;
 if(k<5||k==11){
  float floorH=k==0?3.2:k==4?4.85:k==1?4.24:4.5;
  vec2 w=U/vec2(k==0?3.:1.72,floorH);
  vec2 f=fract(w);
  float pane=hash(floor(w)+floor(P.xz/90.));
  float row=hash(vec2(floor(w.y),floor(P.z/80.)));
  float reflection=smoothstep(-.32,.21,r.y+.085*sin(r.x*13.)+.035*sin(r.z*51.));
  float sun=pow(max(0.,dot(r,normalize(vec3(-1.,.12,-.35)))),6.);
  vec3 glass=mix(vec3(.08,.2,.31),vec3(.64,.82,.98),reflection);
  glass+=vec3(.65,.32,.13)*sun*(1.-day);
  if(k==1)glass=mix(glass,vec3(.64,.71,.76),.29);
  if(k==4)glass*=vec3(.68,1.04,.88);
  if(k==2)glass*=vec3(.66,.82,1.);
  c=glass*(.65+row*.19+pane*.12)*(.74+ao*.26);
  if(k==0)c=mix(vec3(.27,.32,.4),vec3(.92,.76,.63),light)*(.66+.33*hash(floor(P.xz/36.)));
  float frame=step(f.y,k==0?.47:k==1?.26:.17)+step(f.x,k==0?.34:.055);
  float lamp=step(.87-.29*night,pane*.64+row*.36)*(1.-day);
  c=mix(c*ambient,warm*(.6+.48*pane),lamp);
  vec3 stone=mix(vec3(.39,.44,.51),vec3(1.,.86,.7),light)*ambient;
  if(k==3&&abs(abs(fract(w.y/14.)-.5)-abs(fract(U.x/41.)-.5))<.024)frame=1.;
  c=mix(c,stone,min(1.,frame)*(k==0?.87:.69));
  if(k==11&&f.y<.17)c+=warm*.42*(1.-day);
 }else if(k==9){
  c=vec3(.21,.25,.3)*ambient;
  if(abs(U.y-round(U.y/3.5)*3.5)<.1&&fract(U.x/7.)<.55)c+=.21;
  if(fract(U.x/19.)<.12&&abs(U.y-2.)<.86)c+=warm*(1.-day);
 }else{
  if(k==5)c=mix(vec3(.49,.54,.6),vec3(1.,.88,.7),light);
  if(k==6)c=vec3(.35,.39,.44)+.045*hash(floor(U/5.));
  if(k==7)c=vec3(.28,.33,.32)+.023*hash(floor(U/11.));
  if(k==8)c=vec3(.09,.22,.19)+vec3(.19,.18,.06)*light;
  if(k==10)c=vec3(.59,.55,.49);
  if(k==12)c=vec3(.04,.38,.32)+light*.24+fract(P.y/5.6)*.11+step(.89,fract(U.x*.7))*.16;
  c*=k==12?1.:ambient;
 }
 if(P.y<65.&&length(P.xz)<540.){
  vec2 a=vec2(.92,.392);
  vec2 b=vec2(-a.y,a.x);
  float shadow=1.;
  for(int i=0;i<7;i++){
   vec2 delta=P.xz-(i==0?vec2(142.,-106.):i==1?vec2(-36.,12.):i==2?vec2(-24.,-74.):i==3?vec2(51.,104.):i==4?vec2(107.,166.):i==5?vec2(159.,121.):vec2(215.,71.));
   float along=dot(delta,a);
   shadow=min(shadow,smoothstep(19.,36.,abs(dot(delta,b)))+smoothstep(120.,270.,along)+step(along,0.));
  }
  c*=mix(.64,1.,shadow);
 }
 float fog=1.-exp(-max(0.,d-620.)*.00076);
 vec3 haze=mix(mix(vec3(.97,.74,.62),vec3(.78,.87,.93),day),vec3(.095,.14,.26),night);
 haze+=vec3(.39,.25,.11)*exp(-distance(eye,normalize(vec3(.36,.024,-1.)))*5.)*(1.-night)*(1.-day);
 gl_FragColor=vec4(mix(c,haze,fog),1.);
 }`})
 scene.add(new T.Mesh(geo,mat))
 return targets
}
