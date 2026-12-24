import {samples} from './facades'
import * as T from 'three'
export function city(scene,map,uni){
 const {sin,cos,PI,hypot}=Math
 const pos=[],uv=[],kind=[],indices=[],evidence=[]
 let source=0
 function v([x,z],y,u,w,k){pos.push(x,y,z);uv.push(u,w);kind.push(k);evidence.push(source)}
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
 const elev=map.elevation
 const cover=new T.DataTexture(map.cover,401,401,T.RedFormat)
 cover.magFilter=cover.minFilter=T.LinearFilter;cover.needsUpdate=true
 uni.veg={value:cover}
 // Terrain shares vertices, without a flat plane hiding low areas.
 for(let j=0;j<=160;j++)for(let i=0;i<=160;i++){
  let x=i*25-2000,z=j*25-2000,n=kind.length
  v([x,z],elev(x,z)-.48,x,z,7)
  if(i&&j)indices.push(n-162,n-161,n,n-162,n,n-1)
 }
 const ground=new T.DataTexture(map.reflectance,401,401,T.RGBAFormat)
 ground.magFilter=ground.minFilter=T.LinearFilter;ground.needsUpdate=true
 uni.baseMap={value:ground}
 // Vertical offsets on coplanar map layers prevent depth fighting. They are display offsets.
 function print(poly,k,y=.12){
  let first=kind.length;fill(poly,y,k)
  for(let i=first;i<kind.length;i++)pos[i*3+1]+=elev(pos[i*3],pos[i*3+2])
 }
 for(const [w,road,p] of map.roads){
  for(let i=1;i<p.length;i++){
   const [ax,az]=p[i-1],[bx,bz]=p[i],dx=bx-ax,dz=bz-az,l=hypot(dx,dz)
   if(!l)continue
   const count=Math.ceil(l/10)
   for(let j=0;j<count;j++){
    const a=[ax+dx*j/count,az+dz*j/count],b=[ax+dx*(j+1)/count,az+dz*(j+1)/count],n=kind.length
    line(a,b,w||1,.25,['path','pedestrian','footway'].includes(road)?10:9)
    for(let m=n;m<kind.length;m++)pos[m*3+1]+=elev(pos[m*3],pos[m*3+2])
   }
  }
 }
 const [a,b,c,d]=map.plan.transform,at=([u,v])=>[u*a-v*b+c,u*b+v*a+d]
 // Plan classes are a schematic map layer. No inferred podium heights.
 fill(map.plan.outline.map(at),.33,16)
 for(const [u,v,r] of map.plan.beds)fill([[u,v],[r,v],[r,v+2],[u,v+2]].map(at),.53,8)
 source=2
 for(const [,p] of map.context)print(p,13)
 const targets=new Map()
 function tower(p,h,index,x,z){
  targets.set(kind.length,index)
  const scale=s=>p.map(([u,v])=>[x+(u-x)*s,z+(v-z)*s])
  // Select the horizontal texture coordinate along each major facade.
  function surface(bottom,top,lo,hi,start,end){
   for(let j=0;j<p.length;j++){
    const m=(j+1)%p.length,[u,v]=p[j],[q,r]=p[m]
    const sign=(q-u)*(r-v)>0?1:-1
    const proj=([px,pz])=>px+sign*pz
    const values=p.map(proj),min=Math.min(...values),span=Math.max(...values)-min
    const U=i=>(values[i]-min)/span
    const n=kind.length,k=20+index
    vtx(bottom[j],lo,U(j),start,k);vtx(bottom[m],lo,U(m),start,k)
    vtx(top[m],hi,U(m),end,k);vtx(top[j],hi,U(j),end,k)
    indices.push(n,n+1,n+2,n,n+2,n+3)
   }
  }
  const vtx=v
  if(index===0){
   // Relative break points digitised from the north view, y=103 (tip) to y=884 (foot).
   const H=y=>h*(884-y)/(884-103)
   surface(p,p,0,H(354),0,1)
   prism(scale(.96),H(354),H(283),14)
   prism(scale(1.015),H(283),H(276),6)
   prism(scale(.87),H(276),H(247),4)
   for(let j=0;j<15;j++){
    const s=.90-j*.056
    prism(scale(s),H(247-j*7.6),H(247-(j+1)*7.6),12,scale(s-.034),6)
   }
   prism(ring(x,z,1.2,1.2,8),H(133),h,6,ring(x,z,.18,.18,8))
  }else if(index===1||index===2){
   // The inner crease sits below the outer wings (IFC towers of Istanbul).
   const depth=h*(index===1?60/805:27/564)
   surface(p,p,0,h-depth,0,1)
   const extent=Math.max(...p.map(([u,v])=>Math.abs((u-x)-(v-z))))
   const tip=([u,v])=>h-depth+depth*Math.abs((u-x)-(v-z))/extent
   for(let i=0;i<p.length;i++){
    const A=p[i],B=p[(i+1)%p.length],n=kind.length
    quad(A,B,B,A,h-depth,h,5)
    pos[(n+2)*3+1]=tip(B);pos[(n+3)*3+1]=tip(A)
    v(A,tip(A),0,0,6);v(B,tip(B),1,0,6);v([x,z],h-depth,0,1,6);indices.push(n+4,n+5,n+6)
   }
  }else if(index===3||index===4){
   const cap=index===3?h*30/680:h*19/425
   surface(p,p,0,h-cap,0,1)
   prism(p,h-cap,h,5)
  }else{
   // Eight-point plan described by IFC. Width ratios from the two photographed outlines.
   const [rx,rz]=[0,1].map(k=>(Math.max(...p.map(a=>a[k]))-Math.min(...p.map(a=>a[k])))/2)
   const levels=index===5?[[0,1],[.26,.74],[.53,.63],[.75,.69],[1,.80]]:[[0,1],[.25,.76],[.52,.69],[.75,.73],[1,.84]]
   const section=s=>Array.from({length:16},(_,j)=>{
    const angle=j*PI/8,r=s*(j%2?.9:1)
    return [x+cos(angle)*rx*r,z+sin(angle)*rz*r]
   })
   p=section(1)
   for(let i=1;i<levels.length;i++){
    const [t,r]=levels[i-1],[T,R]=levels[i]
    surface(section(r),section(R),h*t,h*T,t,T)
   }
   fill(section(levels.at(-1)[1]),h,6)
  }
 }
 for(const [id,h,p] of map.blocks){
  const index=map.towers.findIndex(t=>t.osm===id)
  if(index>=0){
   source=1
   const t=map.towers[index]
   tower(p,t.h,index,t.x,t.z)
   targets.set(kind.length,-1)
  }else if(h>0){
   source=1
   const ys=p.map(pt=>elev(...pt))
   prism(p,Math.min(...ys)-.5,ys.reduce((a,b)=>a+b,0)/ys.length+h,0)
  }else{
   source=2
   print(p,13,.44)
  }
 }
 let geo=new T.BufferGeometry()
 for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['kind',kind,1],['source',evidence,1]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size))
 geo.setIndex(indices)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni,vertexShader:`
 attribute float kind,source;
 varying vec3 P; varying vec2 U; varying float K,S;
 void main(){P=position;U=uv;K=kind;S=source;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 P; varying vec2 U; varying float K,S;
 uniform float night,day,evidence; uniform sampler2D veg,baseMap;
 ${samples}
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 void main(){
 int raw=int(K+.5); int k=raw;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=isOrthographic?vec3(0.,-1.,0.):normalize(P-cameraPosition);
 vec3 r=reflect(eye,n);
 float d=isOrthographic?450.:distance(P,cameraPosition);
 float light=max(dot(n,normalize(vec3(-.84,.48,-.35))),0.);
 float ao=smoothstep(0.,100.,P.y);
 vec3 warm=vec3(1.,.68,.33);
 vec3 c=vec3(.28,.34,.39);
 float ambient=1.-.62*night+.24*day;
 if(k>=20){
  vec3 photo=facade(k-20,clamp(U,.001,.999));
  c=photo*(.8+.38*light+.18*day-.48*night);
  c+=warm*(1.-day)*(.14+.19*night)*pow(max(0.,dot(r,normalize(vec3(.31,.05,-1.)))),10.);
 }else if(k==13){
  c=mix(vec3(.35,.4,.44),vec3(.64,.65,.65),.5+.4*sin(P.x*.013))*ambient;
 }else if(k==0){
  c=vec3(.43,.49,.53)*ambient*(.82+.45*light);
 }else if(k==14||k==4){
  c=vec3(.18,.27,.31)*ambient+vec3(.38,.38,.32)*step(.83,fract(k==4?U.x*.57:U.y*.28));
 }else if(k==9){
  c=vec3(.21,.25,.3)*ambient;


 }else{
  if(k==5)c=mix(vec3(.49,.54,.6),vec3(1.,.88,.7),light);
  if(k==6)c=vec3(.35,.39,.44)+.045*hash(floor(U/5.));
  if(k==7){
   float ndvi=texture2D(veg,(P.xz+2005.)/4010.).r;
   c=mix(vec3(.22,.29,.32),pow(texture2D(baseMap,(P.xz+2005.)/4010.).rgb,vec3(.6)),.72)*(.8+.36*light);
   if(evidence>.5)c=mix(vec3(.18,.24,.3),vec3(.33,.88,.46),smoothstep(.18,.56,ndvi));
  }
  if(k==8)c=vec3(.09,.22,.19)+vec3(.19,.18,.06)*light;
  if(k==16){
   vec2 p=fract(vec2(P.x+P.z,P.x-P.z)*.33);
   c=mix(vec3(.59,.55,.48),vec3(.78,.73,.65),step(.05,min(p.x,p.y)));
  }
  if(k==17)c=vec3(.1,.62,.75);
  if(k==10)c=vec3(.59,.55,.49);
  if(k==12)c=vec3(.08,.27,.23)+light*.26+fract(P.y/5.6)*.11+step(.89,fract(U.x*.7))*.16;
  c*=k==12?.9:ambient;
 }
 if(S<.5&&P.y<65.&&length(P.xz)<540.){
  vec2 a=vec2(.92,.392);
  vec2 b=vec2(-a.y,a.x);
  float shadow=1.;
  for(int i=0;i<7;i++){
   vec2 delta=P.xz-(i==0?vec2(142.,-106.):i==1?vec2(-36.,12.):i==2?vec2(-24.,-74.):i==3?vec2(51.,104.):i==4?vec2(197.,-29.):i==5?vec2(159.,121.):vec2(215.,71.));
   float along=dot(delta,a);
   shadow=min(shadow,smoothstep(19.,36.,abs(dot(delta,b)))+smoothstep(120.,270.,along)+step(along,0.));
  }
  c*=mix(.64,1.,shadow);
 }
 if(evidence>.5){
  if(S>1.5)c=vec3(.83,.46,.18)*(.67+.33*light);
  if(S>.5&&S<1.5)c=vec3(.18,.74,.92)*(.6+.4*light);
  if(k==8)c=vec3(.32,.9,.45);
 }
 if(k==7&&P.y<6.&&length(P.xz)<370.)c*=.94;
 float fog=max(1.-exp(-max(0.,d-650.)*.0013),smoothstep(1150.,1950.,max(abs(P.x),abs(P.z))));
 vec3 haze=mix(mix(vec3(.97,.74,.62),vec3(.78,.87,.93),day),vec3(.095,.14,.26),night);
 haze+=vec3(.39,.25,.11)*exp(-distance(eye,normalize(vec3(.31,.016,-1.)))*5.)*(1.-night)*(1.-day);
 gl_FragColor=vec4(mix(c,haze,fog),1.);
 }`})
 const mesh=new T.Mesh(geo,mat)
 scene.add(mesh)
 return ray=>{
  const hit=ray.intersectObject(mesh,false)[0]
  if(!hit)return -1
  let id=-1
  for(const [first,i] of targets){
   if(first>hit.face.a)break
   id=i
  }
  return id
 }
}
