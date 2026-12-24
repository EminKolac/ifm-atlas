import {siteTexture} from './site'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {samples} from './facades'
import * as T from 'three'
export async function city(scene,map,uni){
 const cover=new T.DataTexture(map.cover,401,401,T.RedFormat)
 cover.magFilter=cover.minFilter=T.LinearFilter;cover.needsUpdate=true
 uni.veg={value:cover}
 const ground=new T.DataTexture(map.reflectance,401,401,T.RGBAFormat)
 ground.magFilter=ground.minFilter=T.LinearFilter;ground.needsUpdate=true
 uni.baseMap={value:ground}
 const [{scene:asset}]=await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./atlas.glb'),siteTexture(map,uni)])
 const geo=asset.children[0].geometry
 geo.setAttribute('kind',geo.attributes._kind)
 geo.setAttribute('source',geo.attributes._source)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:uni,vertexShader:`
 attribute float kind,source;
 varying vec3 P; varying vec2 U; varying float K,S;
 void main(){P=position;U=uv;K=kind;S=source;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 P; varying vec2 U; varying float K,S;
 uniform float night,day,evidence; uniform sampler2D veg,baseMap,site; uniform vec4 registration;
 ${samples}
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float foliage(vec2 p){
  vec2 cell=floor(p),t=smoothstep(vec2(0.),vec2(1.),fract(p));
  return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),t.x),
             mix(hash(cell+vec2(0.,1.)),hash(cell+1.),t.x),t.y);
 }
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
 if(k==76){
   // One exposed stone opening below the curtain wall.
   vec2 pixel=mix(mix(vec2(886.,1021.),vec2(873.,1020.),U.x),
                  mix(vec2(884.,963.),vec2(871.,962.),U.x),U.y);
   c=texture2D(tex6,vec2(pixel.x/960.,1.-pixel.y/1379.)).rgb*ambient*(.87+.23*light);
 }else if(k==74||k==75){
   // Southeast office, dogu.jpg. Dark end panes and sunlit long wall.
   vec2 pixel=k==74?
     mix(mix(vec2(818.,917.),vec2(803.,922.),U.x),mix(vec2(805.,545.),vec2(789.,558.),U.x),U.y):
     mix(mix(vec2(904.,921.),vec2(860.,915.),U.x),mix(vec2(892.,542.),vec2(848.,533.),U.x),U.y);
   c=texture2D(tex6,vec2(pixel.x/960.,1.-pixel.y/1379.)).rgb*ambient*(.91+.22*light);
 }else if(k==52||k==53){
   c=facade(k-41,clamp(U,.001,.999))*(.89+.21*light+.14*day-.49*night);
 }else if(k==48){
   c=vec3(.095,.115,.135)*ambient;
 }else if(k==49||k==51){
   c=mix(vec3(.27,.24,.22),vec3(.83,.72,.56),light)*ambient;
   if(k==51)c*=.62+.38*smoothstep(2.,18.,P.y);
 }else if(k==50){
   c=mix(vec3(.15,.19,.25),vec3(.63,.71,.76),clamp(r.y+.4,0.,1.))*ambient;
   c+=warm*night*.42*step(.63,hash(floor(U/vec2(3.,5.))));
 }else if(k==45){
   vec2 p=mat2(.8,.6,-.6,.8)*P.xz;
   float leaf=.42*foliage(p*1.5)+.33*foliage(P.xz*8.);
   leaf+=.25*mix(foliage(p*39.),.5,smoothstep(4.,22.,d));
   c=mix(vec3(.08,.19,.08),vec3(.54,.59,.20),smoothstep(.16,.88,leaf))*ambient;
 }else if(k==46){
   c=vec3(.77,.71,.60)*(.62+.38*light)*ambient;
 }else if(k==47){
   vec2 axis=normalize(registration.xy+vec2(-registration.y,registration.x));
   vec2 tile=vec2(dot(P.xz,axis),dot(P.xz,vec2(-axis.y,axis.x)))/vec2(1.2,.6);
   float tone=hash(floor(tile));
   vec2 line=abs(fract(tile)-.5);
   float fade=smoothstep(.15,.6,max(fwidth(tile.x),fwidth(tile.y)));
   float joint=mix(smoothstep(.46,.5,max(line.x,line.y)),.08,fade);
   vec3 stone=mix(vec3(.58,.55,.51),vec3(.78,.75,.68),mix(tone,.5,fade));
   c=mix(stone-joint*.13,vec3(.68,.65,.59),smoothstep(20.,105.,d))*ambient;
 }else if(k>=38&&k<=44){
  if(k==43)k=38;
  if(k==44)k=40;
  float edge=min(U.y,1.-U.y);
  float aa=clamp(fwidth(U.y),.0002,.1);
  float border=1.-smoothstep(.016,.016+aa,edge);
  float paint=0.;
  if(k==40||k==41){
   float center=k==40?abs(U.y-.5):abs(abs(U.y-.5)-.16667);
   paint=(1.-smoothstep(.005,.005+aa,center))*step(.55,fract(U.x/9.));
  }
  vec3 color=k==39?vec3(.62,.6,.55):vec3(.19,.22,.25);
  if(k==42)color=vec3(.5,.54,.56);
  else color=mix(color,vec3(.74,.74,.69),max(border,paint));
  c=color*ambient*(.82+.3*light);
 }else if(k==67){
  float q=U.y*(712.-14.)/(14.+717.);
  float row=(712.-717.*q)/(1.+q);
  float margin=126.-(row-77.)*.172;
  float x=mix(margin,507.-margin,clamp(U.x,.015,.985));
  c=facade(14,vec2(x/500.,1.-row/800.))*ambient*(.86+.24*light);
 }else if(k==68){
  c=mix(vec3(.29,.25,.21),vec3(.72,.63,.41),light)*ambient;
 }else if(k==69||k==70){
  // Rows on the common corner. The top of the photo is cropped.
  float q=U.y*(584.-62.)/(62.+530.);
  float row=(584.-530.*q)/(1.+q);
  float middle=216.+row*.024;
  float l=.74*row+151.,r=.8*row+120.;
  vec2 left=vec2(152.-l*.089,l);
  vec2 right=vec2(301.+r*.182,r);
  vec2 edge=vec2(middle,row);
  vec2 pixel=k==69?mix(left,edge,U.x):mix(edge,right,U.x);
  c=facade(15,vec2(pixel.x/500.,1.-pixel.y/653.))*ambient*(.84+.31*light);
 }else if(k==66||k==71){
  // Context masses have no surveyed openings. Keep the distinction visible.
  c=mix(vec3(.29,.37,.44),vec3(.64,.69,.72),.16+.65*light+.19*abs(n.y))*ambient;
 }else if(k==64){
  // West wing seen obliquely beside the tower in ziraat.jpg.
  c=facade(13,clamp(U,.001,.999))*ambient*(.91+.24*light);
 }else if(k==65){
  // Southern screen in November 2025. The foreground partially obscures the lower right.
  vec2 pixel=mix(mix(vec2(335.,940.),vec2(440.,934.),U.x),
                 mix(vec2(335.,849.),vec2(439.,829.),U.x),U.y);
  c=texture2D(tex3,vec2(pixel.x/960.,1.-pixel.y/1280.)).rgb;
  c*=ambient*(.94+.22*light);
 }else if(k==63){
  c=vec3(.48,.48,.46)*ambient;
 }else if(k==62){
  vec2 pixel=mix(mix(vec2(36.,833.),vec2(118.,836.),U.x),
                 mix(vec2(49.,754.),vec2(128.,758.),U.x),U.y);
  c=texture2D(tex8,vec2(pixel.x/960.,1.-pixel.y/960.)).rgb*ambient*(.92+.24*light);
 }else if(k==61){
  c=mix(vec3(.10,.15,.20),vec3(.46,.58,.67),smoothstep(-.5,.6,r.y))*ambient*(.85+.38*light);
  c+=vec3(.18,.16,.12)*pow(max(0.,dot(r,normalize(vec3(.31,.05,-1.)))),14.)*day;
 }else if(k==72||k==73||k==24){
  // Halkbank B, east.jpg. Sample the fascia, the narrow return and
  // each glazed screen separately. Stop above the foreground podium.
  vec2 pixel;
  if(k==72){
   pixel=mix(mix(vec2(489.,601.),vec2(580.,590.),U.x),
             mix(vec2(489.,569.),vec2(580.,556.),U.x),U.y);
  }else if(k==73){
   pixel=mix(mix(vec2(558.,873.),vec2(583.,872.),U.x),
             mix(vec2(554.,600.),vec2(578.,596.),U.x),U.y);
  }else if(U.x>3.5){
   pixel=mix(mix(vec2(465.,869.),vec2(552.,874.),U.x-4.),
             mix(vec2(465.,803.),vec2(552.,797.),U.x-4.),U.y);
  }else if(U.x>1.5){
   pixel=mix(mix(vec2(464.,781.),vec2(551.,774.),U.x-2.),
             mix(vec2(464.,706.),vec2(551.,697.),U.x-2.),U.y);
  }else{
   pixel=mix(mix(vec2(464.,682.),vec2(551.,673.),U.x),
             mix(vec2(463.,609.),vec2(551.,596.),U.x),U.y);
  }
  c=texture2D(tex4,vec2(pixel.x/960.,1.-pixel.y/1280.)).rgb*ambient*(.9+.21*light);
 }else if(k==60){
  // Stone fascia directly from the south photograph.
  vec2 pixel=mix(mix(vec2(409.,368.),vec2(301.,312.),U.x),
                 mix(vec2(409.,344.),vec2(301.,278.),U.x),U.y);
  c=texture2D(tex3,vec2(pixel.x/960.,1.-pixel.y/1280.)).rgb*ambient*(.95+.17*light);
 }else if(k==58){
  // West end of A, south.jpg. Avoid the foreground at street level.
  float u=clamp(((1.-U.x)-.045)/.91,0.,1.);
  vec2 pixel=mix(mix(vec2(219.,939.),vec2(285.,932.),u),
                 mix(vec2(234.,331.),vec2(290.,289.),u),U.y);
  c=texture2D(tex3,vec2(pixel.x/960.,1.-pixel.y/1280.)).rgb*ambient*(.85+.28*light);
 }else if(k==59){
  // The logo-bearing end of A is behind B in the northeast photo.
  vec2 pixel=mix(mix(vec2(139.,628.),vec2(65.,617.),U.x),
                 mix(vec2(141.,573.),vec2(74.,562.),U.x),U.y);
  c=texture2D(tex8,vec2(pixel.x/960.,1.-pixel.y/960.)).rgb*ambient*(.85+.28*light);
 }else if(k==57){
  // Reuse the north sampler, avoiding a seventeenth texture unit.
  float u=clamp((U.x*92.-6.)/80.,0.,1.);
  vec2 pixel=mix(mix(vec2(176.,864.),vec2(255.,864.),u),
                 mix(vec2(208.,432.),vec2(288.,452.),u),U.y);
  c=texture2D(tex8,vec2(pixel.x/960.,1.-pixel.y/960.)).rgb*ambient*(.85+.28*light);
 }else if(k==56){
  vec2 pixel=vec2(mix(166.,187.,U.x),mix(363.,279.,U.y));
  vec3 panel=texture2D(tex7,vec2(pixel.x/960.,1.-pixel.y/719.)).rgb;
  c=panel*vec3(.72,.86,1.15)*ambient*(.8+.3*light);
 }else if(k==55){
  // Narrow return visible between the two west towers, clear of the foreground.
  vec2 pixel=vec2(mix(248.,253.,U.x),mix(373.,245.,U.y)+U.x*3.);
  vec3 panel=texture2D(tex7,vec2(pixel.x/960.,1.-pixel.y/719.)).rgb;
  c=panel*vec3(.94,.98,1.05)*ambient*(.8+.3*light);
 }else if(k==54){
  vec2 pixel=vec2(mix(178.,246.,U.x),254.-13.*U.y+U.x);
  vec3 panel=texture2D(tex7,vec2(pixel.x/960.,1.-pixel.y/719.)).rgb;
  c=panel*vec3(.78,.91,1.08)*(.84+.34*light+.18*day-.56*night);
  c+=night*warm*.52*step(.79,hash(vec2(floor(U.x*20.),floor(P.y/7.))));
 }else if(k>=34&&k<=37){
  vec3 panel=facade(k-27,clamp(U,.001,.999));
  vec3 tint=k==34?vec3(.76,.88,1.08):vec3(.96,1.,1.06);
  c=panel*tint*(.84+.34*light+.18*day-.56*night);
  c+=night*warm*.52*step(.79,hash(floor(U*vec2(8.,14.))));
 }else if(k==30){
  vec2 grid=U/vec2(1.45,1.32);
  vec2 seam=abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.0001));
  c=vec3(.94,.92,.86)*(.72+.35*light)*ambient*(.86+.14*smoothstep(.0,.85,min(seam.x,seam.y)));
 }else if(k==31){
  vec2 q=U/.83;
  vec2 p=abs(fract(q)-.5);
  float star=min(max(p.x,p.y),(p.x+p.y)*.707107);
  float line=min(abs(star-.345),abs(p.x+p.y-.5)*.707107);
  float aa=clamp(length(fwidth(q))*.5,.002,.18);
  float metal=1.-smoothstep(.026-aa,.026+aa,line);
  c=mix(vec3(.095,.235,.26)+.19*max(r.y,0.),vec3(.95,.91,.8),metal)*ambient*(.77+.35*light);
 }else if(k==32){
  c=vec3(.085,.29,.39)*ambient;
 }else if((k==21||k==22)&&U.y<0.){
  // Below the photographed glazing, continue with plain glass.
  c=vec3(.19,.25,.30)*ambient*(.78+.38*light);
 }else if(k>=20){
  vec2 patchUV=U;
  // ikiz.jpg: trees interrupt the last ten bays of tower I. Reuse
  // ten unobstructed bays (rows 758–1061) below that joint.
  if(k==21&&U.y<369./1276.){
   patchUV.y=(672.-(369.-U.y*1276.)*(303./369.))/1276.;
  }
  vec3 photo=facade(k-20,clamp(patchUV,.001,.999));
  c=photo*(.8+.38*light+.18*day-.48*night);
  c+=warm*(1.-day)*(.14+.19*night)*pow(max(0.,dot(r,normalize(vec3(.31,.05,-1.)))),10.);
 }else if(k==19){
  float mullion=smoothstep(.84,.94,fract(U.x*.7));
  float course=smoothstep(.76,.85,fract(P.y*.24));
  c=mix(vec3(.34,.39,.47),vec3(.12,.15,.19),max(course,mullion*.6))*ambient;
 }else if(k==18){
  float slat=U.x*2.6;
  float fin=mix(1.-smoothstep(.06,.18,abs(fract(slat)-.5)),.24,smoothstep(.15,.65,fwidth(slat)));
  vec3 bronze=vec3(.54,.42,.30)*(.65+.6*light);
  vec3 glazing=mix(vec3(.22,.24,.26),vec3(1.,.64,.21),night*.9);
  float frame=1.-smoothstep(.02,.075,abs(fract(U.x*.22)-.5));
  float rail=1.-smoothstep(.012,.035,abs(U.y-.5));
  c=mix(mix(glazing,bronze,fin)+vec3(.18,.13,.06)*light,bronze*.5,max(frame,rail));
 }else if(k==13){
  c=mix(vec3(.35,.4,.44),vec3(.64,.65,.65),.5+.4*sin(P.x*.013))*ambient;
 }else if(k==0){
  c=vec3(.43,.49,.53)*ambient*(.82+.45*light);
 }else if(k==14||k==4){
  float coord=k==4?U.x*.57:U.y*.28;
  float width=max(.0001,fwidth(coord));
  float edge=min(.085,width*.5);
  float bar=1.-smoothstep(.085-edge,.085+edge,abs(fract(coord)-.915));
  c=vec3(.18,.27,.31)*ambient+vec3(.38,.38,.32)*mix(bar,.17,smoothstep(.12,.65,width));
 }else if(k==9){
  c=vec3(.21,.25,.3)*ambient;


 }else{
  if(k==1)c=vec3(.84,.80,.70)*(.68+.42*light);
  if(k==2)c=vec3(.13,.17,.21)*(.65+.56*light);
  if(k==3)c=vec3(.29,.32,.34)*(.7+.65*light);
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
  if(k==11){
   float f=U.x*.72;
   float frame=1.-smoothstep(.015,.055,abs(fract(f)-.5));
   float rail=1.-smoothstep(.018,.055,abs(fract(U.y*.24)-.5));
   float sky=.5+.5*clamp(r.y,-1.,1.);
   vec3 glass=mix(vec3(.075,.14,.19),vec3(.32,.47,.57),sky);
   glass+=vec3(.035,.045,.06)*hash(vec2(floor(f),floor(U.y*.24)));
   glass+=night*warm*step(.78,hash(floor(vec2(f*.25,U.y*.24))))*.84;
   c=mix(glass,vec3(.48,.5,.51)*(.65+.6*light),max(frame,rail)*.86);
  }
  if(k==12)c=vec3(.08,.27,.23)+light*.26+fract(P.y/5.6)*.11+step(.89,fract(U.x*.7))*.16;
  c*=k==12?.9:ambient;
 }
 if(k==7||k==8||k==9||k==10||k==16){
  vec2 q=P.xz-registration.zw;
  vec2 ab=registration.xy;
  vec2 xy=vec2(dot(q,ab),dot(q,vec2(-ab.y,ab.x)))/dot(ab,ab);
  vec2 coord=xy/vec2(1920.,1014.);
  if(all(greaterThanEqual(coord,vec2(0.)))&&all(lessThan(coord,vec2(1.)))){
   int zone=int(texture2D(site,coord).r*255.+.5);
   float noise=hash(floor(P.xz*1.7))-.5;
   if(zone==2)c=mix(vec3(.29,.42,.18)+noise*.065,vec3(.25,.85,.39),evidence)*ambient;
   if(zone==3)c=vec3(.86,.82,.72)*ambient;
   if(zone==4)c=(vec3(.25,.27,.30)+noise*.026)*ambient;
   if(zone==5)c=vec3(.67,.66,.61)*ambient;
  }
 }
 if(S<.5&&P.y<65.&&length(P.xz)<540.){
  vec2 a=vec2(.92,.392);
  vec2 b=vec2(-a.y,a.x);
  float shadow=1.;
  for(int i=0;i<7;i++){
   vec2 delta=P.xz-(i==0?vec2(142.,-106.):i==1?vec2(-28.72,8.14):i==2?vec2(-24.,-74.):i==3?vec2(51.,104.):i==4?vec2(197.,-29.):i==5?vec2(159.,121.):vec2(215.,71.));
   float along=dot(delta,a);
   shadow=min(shadow,smoothstep(19.,36.,abs(dot(delta,b)))+smoothstep(120.,270.,along)+step(along,0.));
  }
  c*=mix(.64,1.,shadow);
 }
 if(evidence>.5){
  if(S>1.5)c=vec3(.83,.46,.18)*(.67+.33*light);
  if(S>2.5)c=vec3(.77,.54,1.)*(.72+.28*light);
  if(S>3.5)c=vec3(1.,.83,.21);
  if(S>.5&&S<1.5)c=vec3(.18,.74,.92)*(.6+.4*light);
  if(k==8||k==45)c=vec3(.32,.9,.45);
 }
 if(k==7&&P.y<6.&&length(P.xz)<370.)c*=.94;
 float fog=max(1.-exp(-max(0.,d-650.)*(S>.5&&S<1.5?.00032:.0013)),smoothstep(1150.,1950.,max(abs(P.x),abs(P.z)))*smoothstep(250.,900.,d));
 if(k>=66&&k<=71)fog=1.-exp(-max(0.,d-650.)*.00032);
 vec3 haze=mix(mix(vec3(.97,.74,.62),vec3(.78,.87,.93),day),vec3(.095,.14,.26),night);
 haze+=vec3(.39,.25,.11)*exp(-distance(eye,normalize(vec3(.31,.016,-1.)))*5.)*(1.-night)*(1.-day);
 gl_FragColor=vec4(mix(c,haze,fog),1.);
 }`})
 const mesh=new T.Mesh(geo,mat)
 scene.add(mesh)
 return {geometry:geo,pick:ray=>{
  const hit=ray.intersectObject(mesh,false)[0]
  if(hit){
   const kind=geo.attributes._kind.getX(hit.face.a)
   if(kind===67||kind===68)return {nearby:map.buildings.get(462300705)}
   if(kind>=69&&kind<=71)return {nearby:map.buildings.get(399341138)}
   if(kind===66){
    const x=geo.attributes.position.getX(hit.face.a),z=geo.attributes.position.getZ(hit.face.a)
    for(const b of map.buildings.values())if(b.ring.some(([u,v])=>Math.hypot(x-u,z-v)<.001))return {nearby:b}
   }
   if(kind>=48&&kind<=53)return {base:geo.attributes._tower.getX(hit.face.a)-1}
   if(kind>=38&&kind<=41)return hit.point
  }
  return hit?geo.attributes._tower.getX(hit.face.a)-1:-1
 }
}
}
