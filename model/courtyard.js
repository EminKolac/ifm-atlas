import {elevation} from './banks/tcmb.js'
import {detail} from './banks/details.js'

// 922036231 contains the entire rectangular way. Clip its two long edges
// at the west face of 1312251986. Both volumes stand on way 922036230.
export function cornerBoundary(p,inset){
 const [[x,z],[x1,z1]]=inset
 const side=([u,v])=>(u-x)*(z1-z)-(v-z)*(x1-x)
 const out=[]
 for(const [i,a] of p.entries()){
  const b=p[(i+1)%p.length],l=side(a),r=side(b)
  if(l<=0)out.push(a)
  if(l*r<0)out.push(a.map((v,j)=>v+(b[j]-v)*l/(l-r)))
 }
 return out
}
export function courtyard(p,deck,cameras,g){
 const [[x0,z0],,[x2,z2]]=p,x=(x0+x2)/2,z=(z0+z2)/2
 const inset=r=>p.map(([u,v])=>[x+r*(u-x),z+r*(v-z)])
 // West still, 960 x 719. Pair the west eave with the left edge
 // of the partly obscured eave in the NE still.
 const y=row=>elevation(cameras.west,p[0],row)
 const west=y(231),north=elevation(cameras.north,p[1],698)
 const h=(west+north)/2,head=h-(west-y(239))
 const gap=Math.abs(west-north)
 const {walls,belt}=detail(p,g)
 // Full-resolution west image, side return near x=1360. Follow all
 // nine divisions including the sill, rather than extrapolating pitch
 // from the first bay with a camera-dependent height.
 const lines=[1325,1408,1492,1575,1658,1740,1824,1906,1988,2074]
 const levels=lines.map(v=>head-(head-deck)*(v-lines[0])/(lines.at(-1)-lines[0]))
 for(const [i,w] of walls.entries()){
  if(i===0){
   // Twenty visible bays. Repeat only the unobstructed top band.
   for(let j=1;j<levels.length;j++){
    g.quad(p[0],p[1],p[1],p[0],levels[j],levels[j-1],54)
   }
   for(let n=0;n<=20;n++)w.bar(Math.max(0,(n-.1)/20),Math.min(1,(n+.1)/20),deck,head,1)
  }else{
   const b=p[(i+1)%4]
   g.quad(p[i],b,b,p[i],deck,head,i===1?55:4)
  }
 }
 for(const hi of levels.slice(0,-1))belt(hi-.25,hi+.18,1,.26)
 g.fill(p,head,6)
 g.prism(inset(.84),head,h,3)
 for(const w of detail(inset(.84),g).walls){
  for(let i=0;i<=3;i++)w.bar(Math.max(0,i/3-.02),Math.min(1,i/3+.02),head,h,1)
 }
 g.fill(inset(1.055),h-.63,3)
 g.prism(inset(1.055),h-.63,h,1)
 return {osm:1312251986,short:'Avlu kulesi',name:'Batı avlusu · Avlu kulesi',
  x,z,h,envelope:p,derived:true,region:'north',photo:'west',camera:'west',az:-1.26,focus:'22%',
  note:'Köşe yapısının arkasında, aynı podyum üzerinde yükseliyor. Batıdaki üst sırada 20 pencere aksı seçiliyor. Yan yüzde dokuz sıra görülüyor. Örtülü alt sıralarda üst pencere deseni tekrarlandı.',
  check:'Kuzeydoğuda kısmen görünen saçak ile batıdan çıkarılan kot arasında yaklaşık '+Math.round(gap)+' m fark var. Resmî blok harfi, çatı ekipmanı ve arka cephe doğrulanmadı.'}
}
