import {cuts as wingCuts,cornerScreen} from './courtyard-screen.js'
import {cornerBoundary,courtyard} from './courtyard.js'
import {elevation} from './banks/tcmb.js'
import {detail} from './banks/details.js'

// Observations in the native Commons images. Each column in rows uses
// the same vertex (at) in the corresponding OSM way. Storeys are unknown.
// Rows: roof edge, wall head, wall sill, podium, lower lintel.
export const northern=[
 {osm:922036231,short:'Batı avlusu',name:'Batı avlusu · Köşe yapı',
  west:{at:0,rows:[265,277,366,375,432]},az:-1.9,focus:'18%',
  note:'Batı fotoğrafında soldaki köşesi kırık yapı. Altışar pencereli iki kanadı cam şerit ayırıyor. Sağ kanadın dikmeleri çatıya kadar uzanıyor.'},
 {osm:1312251985,short:'Kuzey ucu',name:'Kuzey ucu · Ofis kulesi',
  west:{at:0,rows:[224,233,null,377]},north:{at:3,rows:[663,668,830,841,865]},
  az:2.95,focus:'96%',note:'Kuzeydoğu fotoğrafında en sağdaki kule. Geniş yüzde 14 pencere aksı ve 10 yatay sıra görülüyor. Çatıda geri çekilen bir üst bölüm var.'},
 {osm:1132948420,short:'İç avlu',name:'İç avlu · Ofis kulesi',
  west:{at:0,rows:[275,284,null,377]},north:{at:3,rows:[706,715,817,830,863]},
  az:1.88,focus:'85%',note:'Kuzeydoğu fotoğrafında iki yüksek komşusu arasındaki yapı. Yatay cam sıraları podyum üstündeki koyu bantta sonlanıyor.'},
 {osm:1312251998,short:'Çapraz kule',name:'Kuzey meydanı · Çapraz kule',
  west:{at:3,rows:[260,268,null,376]},north:{at:2,rows:[644,655,808,827,856]},
  az:1.68,focus:'73%',note:'Kuzeydoğu fotoğrafında TCMB’nin sağındaki ilk kule. İki cepheyi koyu düşey cam şerit ayırıyor.'}
]
const mean=a=>a.reduce((v,w)=>v+w,0)/a.length
const centre=p=>[0,1].map(k=>mean(p.map(q=>q[k])))
function resize(p,r){
 const c=centre(p)
 return p.map(q=>q.map((v,k)=>c[k]+r*(v-c[k])))
}
function frames(w,l,r,n,y,h,width){
 for(let i=0;i<=n;i++){
  const u=l+(r-l)*i/n
  w.bar(Math.max(0,u-width/2),Math.min(1,u+width/2),y,h,1,.38)
 }
}
export function northBlocks(map,cameras,g,mark){
 const {prism}=g
 const way=id=>map.blocks.find(b=>b[0]===id)[2]
 const inset=way(1312251986)
 let commonDeck
 const blocks=northern.map((o,i)=>{
  const p=i?way(o.osm):cornerBoundary(way(o.osm),inset),[x,z]=centre(p)
  const views=o.north?['west','north']:['west']
  const samples=views.map(k=>o[k].rows.map(row=>row==null?null:elevation(cameras[k],p[o[k].at],row)))
  const [roof,head,sill,deck,lintel]=[0,1,2,3,4].map(j=>mean(samples.map(a=>a[j]).filter(Number.isFinite)))
  // Only the corner block has a separately mapped outer podium. Use
  // the tower boundary elsewhere, no invented connecting wings.
  const pad=i===0?way(922036230):p
  const floor=Math.min(0,...pad.map(q=>map.elevation(...q)))-.5
  mark(i)
  prism(pad,floor,deck,11)
  const podium=detail(pad,g)
  for(const w of podium.walls){
   frames(w,0,1,Math.max(1,Math.round(w.length/9)),floor,lintel,.96/w.length)
   frames(w,0,1,Math.max(1,Math.round(w.length/3)),lintel,deck,.56/w.length)
  }
  podium.belt(lintel-.52,lintel+.52,1,.55)
  podium.belt(deck-.55,deck,1,.65)
  if(!i){
   commonDeck=deck
   const ledge=elevation(cameras.west,p[0],402)
   podium.belt(ledge-.38,ledge+.38,1,.55)
  }
  prism(resize(p,.93),deck,sill,4)
  // Close the underside visible from the gardens below the recessed band.
  g.fill(p,sill,3)
  // UV runs over each wall independently. The narrow wings of the
  // courtyard block use the same observed six-window module.
  for(const [j,start] of p.entries()){
   const end=p[(j+1)%p.length]
   const at=u=>start.map((x,k)=>x+(end[k]-x)*u)
   const cuts=i===0&&j===0?wingCuts:[0,1]
   for(let k=1;k<cuts.length;k++){
    const l=at(cuts[k-1]),r=at(cuts[k])
    g.quad(l,r,r,l,sill,head,cuts===wingCuts&&k===2?56:34+i)
   }
  }
  g.fill(p,head,6)
  const body=detail(p,g)
  body.belt(sill,sill+.45,1,.52)
  body.belt(head-.65,head,1,.52)
  // Image-space subdivisions on the visible face repeated on hidden faces.
  const rows=[
   [277,289,299,309,319,329,340,350,366],
   [2090,2147,2194,2242,2291,2342,2390,2441,2490,2541,2590],
   [715,724,733,742,751,760,769,778,788,798,808,817],
   [655,667,678,689,700,711,722,733,744,755,766,777,788,798,808]
  ][i]
  for(const row of rows.slice(1,-1)){
   const y=head-(head-sill)*(row-rows[0])/(rows.at(-1)-rows[0])
   if(i===0){
    for(const w of body.walls.slice(1))w.bar(0,1,y-.27,y+.27,1,.18)
   }else body.belt(y-.27,y+.27,i===2?3:1,.18)
  }
  for(const [j,w] of body.walls.entries()){
   if(i===0&&j===0){
    cornerScreen(w,sill,head,roof)
   }else if(i===3){
    const l=j%2?0:.13,r=j%2?.87:1
    w.bar(j%2?r:0,j%2?1:l,sill,head,2,.59)
    frames(w,l,r,12,sill,head,.023)
   }else{
    const n=i===2?14:i===1?(j===2?14:13):Math.max(2,Math.round(w.length/3))
    frames(w,0,1,n,sill,head,i===2?.012:.024)
   }
  }
  // Overhanging cap above a shadow gap. The north end has an additional
  // rooftop enclosure visible above the main eave in the north-east view.
  const cap=resize(p,.84)
  prism(cap,head,roof,3)
  for(const w of detail(cap,g).walls){
   const count=Math.max(2,Math.round(w.length/5))
   frames(w,0,1,count,head,roof-.63,.48/w.length)
  }
  g.fill(resize(p,1.055),roof-.63,3)
  prism(resize(p,1.055),roof-.63,roof,1)
  let h=roof
  if(i===1){
   const rise=elevation(cameras.north,p[o.north.at],655)-samples[1][0]
   h+=rise
   prism(resize(p,.31),roof,h,6)
  }
  const photo=i?'north':'west'
  const diff=i?Math.abs(samples[0][0]-samples[1][0]).toFixed(1).replace('.',','):null
  return {osm:o.osm,short:o.short,name:o.name,note:o.note,az:o.az,focus:o.focus,photo,camera:photo,
   x,z,h,derived:true,region:'north',envelope:p,
   check:(i?'Batı ve kuzeydoğu fotoğraflarından hesaplanan saçak kotları arasında '+diff+' m fark var.':'Çatı yalnız batı fotoğrafında seçilebildi.')+' Adı konumu tarif eder. Resmî blok harfi ve arka cephe doğrulanmadı.'}
 })
 mark(blocks.length)
 blocks.push(courtyard(inset,commonDeck,cameras,g))
 return blocks
}
