import {campus} from './campus'
import * as T from 'three'

// Approximate missing tower positions and upper floors within the OSM podiums.
export const sites=[
 ['Merkez Bankası',142,-106,354,'TCMB Kulesi','354 m','Yeşil taç ve ince tepe kulesi, kampüsün en yüksek yapısını uzaktan tanıtır.'],
 ['Ziraat Bankası',-36,12,219,'Ziraat Kuleleri','219 / 193 m','Yuvarlatılmış köşeleriyle öne çıkan iki kule, ortak bir podyumla birbirine bağlanır.'],
 ['Halkbank',51,104,208,'Halkbank Kuleleri','208 / 156 m','Mavi cam yüzeylerin önündeki dikey kanatlar, kulelerin cephelerini dar şeritlere ayırır.'],
 ['VakıfBank',159,121,221,'VakıfBank Kuleleri','221 / 152 m','Çapraz cephe çizgileri, ikiz kulelerin silüetini kampüsün doğu ucunda belirginleştirir.']
]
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
 for(let [w,bridge,p] of map.roads){
  const y=bridge?3:.42+w*.024
  for(let i=1;i<p.length;i++){
   const [ax,az]=p[i-1],[bx,bz]=p[i],dx=bx-ax,dz=bz-az,l=hypot(dx,dz)
   if(!l)continue
   let count=Math.ceil(l/11)
   for(let j=0;j<count;j++){
    let a=[ax+dx*j/count,az+dz*j/count],b=[ax+dx*(j+1)/count,az+dz*(j+1)/count]
    let n=kind.length
    line(a,b,w,y,w<3?10:9)
    for(let m=n;m<kind.length;m++)pos[m*3+1]+=elev(pos[m*3],pos[m*3+2])
   }
  }
 }
 for(const [x,z,h] of map.trees){
  let y=elev(x,z),r=Math.min(4,h*.38)
  const mid=ring(x,z,r,r,6,x)
  prism(ring(x,z,.25,.25),y-1,y+h*.5,6,ring(x,z,.14,.14),0)
  prism(ring(x,z,r*.48,r*.48,6,x),y+h*.26,y+h*.58,8,mid,0)
  prism(mid,y+h*.58,y+h,8,ring(x,z,r*.32,r*.32,6,x),8)
 }
 // Nearby tagged buildings, grouped by footprint area, supply a conservative proxy.
 const area=p=>Math.abs(p.reduce((s,[x,z],i)=>{let [a,b]=p[(i+1)%p.length];return s+x*b-z*a},0))/2
 const sample=map.blocks.filter(([id,h])=>h>0&&h<100).map(([,h,p])=>[Math.log(area(p)),h,...p[0]])
 function proxy(p){
  let a=Math.log(area(p)),[x,z]=p[0],best=Infinity,height=0
  for(const [b,h,u,v] of sample){
   const score=(a-b)**2+((x-u)**2+(z-v)**2)/1e6
   if(score<best){best=score;height=h}
  }
  return Math.min(height,Math.sqrt(area(p))*.85)
 }
 function building(p,h,k,ledge=false){
  const ys=p.map(([x,z])=>elev(x,z))
  const base=Math.min(...ys),roof=ys.reduce((a,b)=>a+b)/p.length+h
  prism(p,base-2,roof,k)
  if(ledge){
   prism(p,roof,roof+1.1,5)
   const [x,z]=p.reduce(([x,z],[a,b])=>[x+a/p.length,z+b/p.length],[0,0])
   const inner=p.map(([a,b])=>[x+(a-x)*.77,z+(b-z)*.77])
   prism(inner,roof+1,roof+3.4,6)
  }
 }
 source=2
 for(const [h,p] of map.context)building(p,h||proxy(p),13)
 const special=new Map([[1132948418,[219,1]],[1132948419,[193,1]],[883278828,[208,2]],[922036232,[156,2]],[922036226,[152,3]],[922036225,[221,3]],[1238012472,[354,4]]])
 const podiums=new Set([1312251978,1312252000,1312252006,1312251981,922036227,1303755061,883278829,1312252001])
 const low={1312247160:86,1312251998:102,1312251999:114,922036228:22}
 const targets=[]
 function tower(p,h,k,id){
  const [x,z]=[0,1].map(i=>(Math.min(...p.map(a=>a[i]))+Math.max(...p.map(a=>a[i])))/2)
  const scale=(s,poly=p)=>poly.map(([a,b])=>[x+(a-x)*s,z+(b-z)*s])
  targets.push([x,z,h,id])
  function ribs(poly,lo,hi,spacing,r,mat=5){
   poly.forEach(([a,b],i)=>{
    let [c,d]=poly[(i+1)%poly.length],m=Math.ceil(hypot(a-c,b-d)/spacing)
    for(let j=0;j<m;j++){
     let t=j/m,pt=ring(a+(c-a)*t,b+(d-b)*t,r,r)
     prism(pt,lo,hi,mat,pt,0)
    }
   })
  }
  if(k===4){
   // Stone piers below the banded upper mechanical levels, lantern and stepped spire.
   p=scale(1.18)
   prism(p,0,238,4)
   ribs(p,4,238,3.15,.78)
   for(const y of [91,94,235,238])prism(scale(1.035),y,y+1,5)
   prism(scale(.96),239,278,14)
   for(let y=242;y<278;y+=4.5)prism(scale(.99),y,y+.65,5)
   prism(p,277,280,6)
   prism(scale(.865),280,298,4)
   ribs(scale(.88),280,299,2.8,.55)
   for(let j=0;j<15;j++){
    const s=.91-j*.055,y=298+j*2.65
    prism(scale(s),y,y+2.65,12,scale(s-.03),6)
   }
   prism(ring(x,z,2.2,2.2,8),337,354,6,ring(x,z,.25,.25,8))
   for(let a of [-1,1])for(let b of [-1,1]){
    let u=x+36*a,v=z+36*b
    const foot=ring(u,v,16,16)
    prism(foot,0,48,4);ribs(foot,0,48,3,1)
    prism(foot,48,50,5)
    for(let i=0;i<8;i++)prism(ring(u,v,16-i*1.8,16-i*1.8),50+2.6*i,52.6+2.6*i,12,ring(u,v,15-i*1.8,15-i*1.8),6)
    prism(ring(u,v,.7,.7),70,78,6)
   }
  }else if(k===1){
   // Two wings meet in a lower central seam.
   prism(p,0,h-9,1)
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length]
    const tip=([u,v])=>h-8+Math.min(8,Math.abs((u-x)-(v-z))*.19)
    let n=kind.length
    quad(a,b,b,a,h-9,h,5,hypot(a[0]-b[0],a[1]-b[1]),8)
    pos[(n+2)*3+1]=tip(b);pos[(n+3)*3+1]=tip(a)
    const j=kind.length
    v(a,tip(a),0,0,6);v(b,tip(b),1,0,6);v([x,z],h-8,0,1,6);indices.push(j,j+1,j+2)
   }
   for(let i of [12,13,27,28])prism(ring(...p[i],.72,.72),0,h-7,6)
   for(let y=24;y<h-10;y+=4.2)prism(scale(1.009),y,y+.22,5,scale(1.009),0)
  }else if(k===2){
   const corners=ring(x,z,31,31)
   prism(corners,0,h-6,2)
   for(let i=0;i<4;i++){
    let a=corners[i],b=corners[(i+1)%4],l=hypot(a[0]-b[0],a[1]-b[1])
    function rail(t,r,y,H,mat){
     const u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
     prism(ring(u,v,r,r),y,H,mat)
    }
    for(let j=0;j<=12;j++)rail(j/12,j===0||j===12?2.1:.45,0,h-6,j===0||j===12?5:6)
    if(i%2===1){
     for(let y=42;y<h-14;y+=37){
      const aa=scale(1.06,[a,b])
      quad(...aa,aa[1],aa[0],y,y+6,6,l,6)
      for(let j=0;j<32;j++)rail(j/32,.34,y,y+6,5)
     }
    }else{
     for(let j=1;j<10;j++)rail(j/10,.64,0,h-6,5)
    }
   }
   prism(corners,h-7,h,5)
   for(let j=0;j<4;j++){
    const a=corners[j],b=corners[(j+1)%4]
    for(let t of [.04,.96]){
     let u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
     prism(ring(u,v,1.7,1.7),0,h,5)
    }
   }
  }else{
   // Alternating triangular glass facets with a pinched waist.
   const section=t=>Array.from({length:16},(_,i)=>{
    const a=i*PI/8+.04, r=(h>200?26:23)*(1+.28*(2*t-1)**2+.18*(1-t)**6)*(i%2?.9:1)
    return [x+r*cos(a),z+r*sin(a)]
   })
   for(let i=0;i<16;i++){
    const l=20+(h-20)*i/16,H=20+(h-20)*(i+1)/16
    const a=section(i/16),b=section((i+1)/16)
    for(let j=0;j<16;j++){
     let m=(j+1)%16
     quad(a[j],a[m],b[m],b[j],l,H,3,1,H-l,j,l)
     prism(ring(...a[j],.22,.22),l,H,6,ring(...b[j],.22,.22),0)
    }
   }
   fill(section(1),h,6)
  }
 }
 source=0
 campus(map.plan,{fill,prism,ring,line,building})
 const replaced=new Set([883278832,883278833,1312251982,1312251985,1312251986,1312251981,1303755061,922036229,1238012473,1132948420])
 for(let [id,h,p] of map.blocks){
  if(replaced.has(id)||id===1312251978)continue
  if(special.has(id)){source=1;let [a,k]=special.get(id);tower(p,a,k,[0,1,2,3,0][k]);continue}
  let base=podiums.has(id),height=base?19:low[id]||h||proxy(p)
  source=base||low[id]||!h?2:1
  building(p,height,base?11:low[id]?15:h?0:13,low[id]||base)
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
 uniform float night,day,evidence; uniform sampler2D veg;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 void main(){
 int raw=int(K+.5); int k=raw==13?0:raw;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=isOrthographic?vec3(0.,-1.,0.):normalize(P-cameraPosition);
 vec3 r=reflect(eye,n);
 float d=isOrthographic?450.:distance(P,cameraPosition);
 float light=max(dot(n,normalize(vec3(-.84,.48,-.35))),0.);
 float ao=smoothstep(0.,100.,P.y);
 vec3 warm=vec3(1.,.68,.33);
 vec3 c=vec3(.28,.34,.39);
 float ambient=1.-.62*night+.24*day;
 if(k<5||k==11||k==14||k==15){
  float floorH=k==0?3.2:k==4?4.85:k==1?4.24:4.5;
  vec2 w=U/vec2(k==0?3.:k==3?.155:1.72,floorH);
  vec2 f=fract(w);
  float pane=hash(floor(w)+floor(P.xz/90.));
  float row=hash(vec2(floor(w.y),floor(P.z/80.)));
  float reflection=smoothstep(-.32,.21,r.y+.085*sin(r.x*13.)+.035*sin(r.z*51.));
  float sun=pow(max(0.,dot(r,normalize(vec3(-1.,.12,-.35)))),6.);
  vec3 glass=mix(vec3(.08,.2,.31),vec3(.64,.82,.98),reflection);
  glass+=vec3(.65,.32,.13)*sun*(1.-day);
  if(k==1)glass=mix(glass,vec3(.68,.76,.81),.47)+.13*pow(abs(r.x),14.);
  if(k==3)glass=mix(glass,vec3(.27,.43,.48),.25)+.16*step(.5,fract(U.x*.5));if(k==4)glass*=vec3(.52,.7,.65);
  if(k==2)glass*=vec3(.52,.71,.93);
  c=glass*(.65+row*.19+pane*.12)*(.74+ao*.26);
  if(k==0)c=mix(vec3(.27,.32,.4),vec3(.92,.76,.63),light)*(.66+.33*hash(floor(P.xz/36.)));
  float frame=step(f.y,k==0?.47:k==1?.26:.17)+step(f.x,k==0?.34:.055);
  float lamp=step(.917-.32*night,pane*.64+row*.36)*(1.-day);
  c=mix(c*ambient,warm*(.6+.48*pane),lamp);
  vec3 stone=mix(vec3(.39,.44,.51),vec3(1.,.86,.7),light)*ambient;
  if(k==2&&mod(U.x,88.)>44.){c*=1.-.54*step(.84,fract((P.y-11.)/37.));frame=max(frame,step(.94,fract(P.y/12.3)));}
  if(k==15)frame=max(step(f.y,.125),step(f.x,.14)+step(.84,fract(U.x/4.4)));
  if(k==1){frame=step(f.y,.065)+step(f.x,.038);c*=1.-.54*step(f.y,.22);}
  if(k==4)frame=max(step(f.y,.11),step(f.x,.24));
  if(k==11)frame=max(step(fract(U.x/3.9),.29),step(fract(U.y/9.),.13));
  if(k==14)frame=step(f.y,.35);
  if(k==3){
   float truss=min(abs(fract(U.x*2.5+U.y/8.)-.5),abs(fract(U.x*2.5-U.y/8.)-.5));
   c*=.82+.18*smoothstep(.01,.075,truss);
   float rib=min(abs(fract(U.x*.5+U.y/90.)-.5),abs(fract(U.x*.5-U.y/90.)-.5));
   if(rib<.015)c*=.48;
   frame=.35*step(f.y,.09)+.24*step(.93,fract(U.x*3.+U.y/7.))+.24*step(.93,fract(U.x*3.-U.y/7.));
  }
  c=mix(c,stone,min(1.,frame)*(k==0?.87:.69));
  if(k==11&&fract(U.y/9.)<.19)c+=warm*.36*(1.-day);
  if((k==15||k==11)&&fract(U.x/4.)<.14)c+=warm*.19*(1.-day);
 }else if(k==9){
  c=vec3(.21,.25,.3)*ambient;
  if(abs(U.y-round(U.y/3.5)*3.5)<.1&&fract(U.x/7.)<.55)c+=.21;
  if(fract(U.x/19.)<.12&&abs(U.y-2.)<.86)c+=warm*(1.-day);
 }else{
  if(k==5)c=mix(vec3(.49,.54,.6),vec3(1.,.88,.7),light);
  if(k==6)c=vec3(.35,.39,.44)+.045*hash(floor(U/5.));
  if(k==7){
   float ndvi=texture2D(veg,(P.xz+2005.)/4010.).r;
   c=mix(vec3(.38,.36,.34),vec3(.16,.27,.15),smoothstep(.12,.56,ndvi))*(.82+.35*light);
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
 if(P.y<65.&&length(P.xz)<540.){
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
  if(S>1.5||S<.5&&(raw==11||raw==15||raw==14))c=vec3(.83,.46,.18)*(.67+.33*light);
  if(S>.5&&S<1.5)c=vec3(.18,.74,.92)*(.6+.4*light);
  if(k==8)c=vec3(.32,.9,.45);
 }
 if(k==7&&P.y<6.&&length(P.xz)<370.)c*=.94;
 float fog=max(1.-exp(-max(0.,d-620.)*.00093),smoothstep(1150.,1950.,max(abs(P.x),abs(P.z))));
 vec3 haze=mix(mix(vec3(.97,.74,.62),vec3(.78,.87,.93),day),vec3(.095,.14,.26),night);
 haze+=vec3(.39,.25,.11)*exp(-distance(eye,normalize(vec3(.31,.016,-1.)))*5.)*(1.-night)*(1.-day);
 gl_FragColor=vec4(mix(c,haze,fog),1.);
 }`})
 scene.add(new T.Mesh(geo,mat))
 return targets
}
