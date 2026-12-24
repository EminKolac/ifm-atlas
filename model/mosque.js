// SP Architects plan, rotated crop at 12x. Register the court to the OSM
// perimeter, preserving the plan's offset between roof and courtyard.
export function mosque(map,{prism,v,kind,indices}){
 const osm=1303755060,envelope=map.blocks.find(b=>b[0]===osm)[2]
 const [,a,b,c]=envelope
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
 const co=Math.cos(angle),si=Math.sin(angle)
 const W=240*Math.hypot(...map.plan.transform.slice(0,2))/12
 const x=(a[0]+c[0])/2-40*si*W/240,z=(a[1]+c[1])/2+40*co*W/240
 const ground=envelope.map(p=>map.elevation(...p))
 const base=Math.max(...ground)
 prism(envelope,Math.min(...ground)-.5,base,30,envelope,1)
 const pt=(u,w)=>[x+W*(u*co-w*si),z+W*(u*si+w*co)]
 const y=h=>base+h*W
 function box(l,r,f,b,h,t,k){
  const p=[pt(l,f),pt(r,f),pt(r,b),pt(l,b)]
  prism(p,y(h),y(t),k,p,k)
 }
 // Four independent elevations. Coordinates in fractions of the roof span.
 function panel(points,k){
  const n=kind.length
  for(const [u,w,h] of points)v(pt(u,w),y(h),u*W,w*W,k)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 const arc=(u,rise)=>Math.sqrt(((.25+rise*rise)/(2*rise))**2-u*u)-(.25-rise*rise)/(2*rise)
 const roof=(u,w)=>.43+arc(2*u*w,.34)
 const steps=32
 for(let i=0;i<steps;i++)for(let j=0;j<steps;j++){
  const u=i/steps-.5,w=j/steps-.5,d=1/steps
  panel([[u,w],[u+d,w],[u+d,w+d],[u,w+d]].map(([l,r])=>[l,r,roof(l,r)]),30)
 }
 for(let side=0;side<4;side++){
  function face(points,k=30,offset=0){
   const n=kind.length
   for(const [u,h] of points){
    const f=.5+offset
    v(pt(...[[u,-f],[f,u],[-u,f],[-f,-u]][side]),y(h),u*W,h*W,k)
   }
   indices.push(n,n+1,n+2)
   if(points.length===4)indices.push(n,n+2,n+3)
  }
  const strip=(l,r,h,t,k,o)=>face([[l,h],[r,h],[r,t],[l,t]],k,o)
  function arch(width,spring,rise,band,k,offset,inside){
   for(let i=0;i<steps;i++){
    const l=i/steps-.5,r=(i+1)/steps-.5
    const h=spring+arc(l,rise),t=spring+arc(r,rise)
    if(inside)face([[l*width,spring],[r*width,spring],[r*width,t],[l*width,h]],inside,offset-.0005)
    face([[l*width,h-band],[r*width,t-band],[r*width,t],[l*width,h]],k,offset)
   }
  }
  arch(1,.43,.34,.054,30,.001,31)
  strip(-.5,.5,0,.43,side?30:31,0)
  for(const sign of [-1,1])strip(.45*sign,.5*sign,0,.45,30,.002)
  if(side){
   strip(-.5,.5,.422,.442,30,.002)
   for(const u of [-.32,-.11,.11,.32]){
    face([[u-.04,.421],[u+.04,.421],[u-.025,.16]],31,.001)
    face([[u-.025,0],[u+.055,0],[u+.04,.36]],31,.001)
   }
  }else{
   arch(.91,.235,.339,.023,30,.003)
   for(const s of [-1,1]){
    face([[.22*s,.17],[.45*s,.225],[.45*s,.32],[.22*s,.23]],30,.002)
    face([[.22*s,0],[.45*s,0],[.45*s,.125],[.22*s,.085]],30,.002)
   }
   box(-.255,.255,-.533,-.5,0,.187,30)
   arch(.51,.187,.243,.093,30,.033,31)
   strip(-.16,.16,.148,.189,30,.034)
   for(const s of [-1,1]){
    strip(.013*s,.118*s,0,.148,31,.034)
    strip(.063*s,.069*s,0,.148,30,.035)
   }
   for(let i=0;i<steps;i++){
    const l=i/steps-.5,r=(i+1)/steps-.5
    const h=.187+arc(l,.243),t=.187+arc(r,.243)
    panel([[l*.51,-.533,h],[r*.51,-.533,t],[r*.51,-.5,t],[l*.51,-.5,h]],30)
   }
  }
 }
 // IMG_0489. Square shaft with one projecting balcony and recessed blue bays.
 const m=-.56,f=-.81
 for(const [radius,h,t] of [[.052,0,1.14],[.084,.94,.978],[.057,1.14,1.158]])
  box(m-radius,m+radius,f-radius,f+radius,h,t,30)
 for(const h of [.07,.265,.46,.655,.99]){
  const t=h+(h>.9?.105:.142)
  for(const s of [-1,1]){
   box(m-.011,m+.011,f+s*.052-.001,f+s*.052+.001,h,t,32)
   box(m+s*.052-.001,m+s*.052+.001,f-.011,f+.011,h,t,32)
  }
 }
 return {osm,x,z,h:y(1.158),base,span:W,envelope,derived:true,short:'Cami',name:'İFM Camii',az:-2.96,
  externalPhoto:'https://steelmuhendislik.net/istanbul-finans-merkezi-camii/',
  note:'Selçuklu motifli metal paneller, iç içe kemerler ve tek şerefeli minare.',
  check:'Çatı sınırı mimari plandan, ön kemerler ve yan pencere dizisi fotoğraflardan çıkarıldı. Minare yüksekliği, arka cephe, çatı eğrisi ve avlu kotu yaklaşık.'}
}
