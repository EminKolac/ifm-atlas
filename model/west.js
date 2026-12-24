import {elevation} from './banks/tcmb.js'
import {detail} from './banks/details.js'

// SP Architects, doubled site plan, origin (995,410). D is the tall
// member. The two 17-storey volumes cannot be assigned E/F individually.
const footprints=[
 [[451,543],[529,466],[580,521],[504,592]],
 [[248,408],[342,408],[342,473],[277,473],[248,445]],
 [[381,408],[462,408],[462,473],[381,473]]
]
const deck=[[243,399],[464,398],[590,520],[463,650],[411,598],[469,539],
 [417,486],[276,486],[239,450]]
// KPF N768 at width 1100. Camera estimated from two Ziraat and two
// Halkbank towers. Control observations and solver: scripts/west-camera.py.
export const kpf={size:[1100,594],camera:[-447.209,104.281,258.470,-.8677933,-.001094886,1118.439,15.784]}
const mean=list=>list.reduce((a,b)=>a+b,0)/list.length
function center(p){return [0,1].map(i=>mean(p.map(q=>q[i])))}
function scaled(p,s){
 const [x,z]=center(p)
 return p.map(([u,v])=>[x+(u-x)*s,z+(v-z)*s])
}
export function westBlocks(transform,cameras,g,mark){
 const [a,b,c,d]=transform
 const at=([i,j])=>{
  const u=(995+i)/2,v=(410+j)/2
  return [a*u-b*v+c,b*u+a*v+d]
 }
 const [D,W,E]=footprints.map(p=>p.map(at))
 const {prism,fill}=g
 const {ziraat,west}=cameras
 // At the west end derive heights relative to the visible base of the
 // SAME pier. The plaza and camera do not share a surveyed vertical datum.
 const rise=(row)=>elevation(west,W[3],row)-elevation(west,W[3],457)
 const base=rise(376)
 const heights=[
  mean([elevation(ziraat,D[0],408),elevation(ziraat,D[3],488)]),
  rise(282),
  elevation(kpf,E[2],346)
 ]
 const metadata=[]
 // Ground floor, colonnade and two upper belts visible in west.jpg.
 const podium=deck.map(at)
 mark(0)
 prism(podium,0,base,4)
 const plinth=detail(podium,g)
 const bands=[433,411,378].map(rise)
 for(const y of bands)plinth.belt(y-.55,y+.35,1,.52)
 for(const w of plinth.walls){
  // Relative bay spacing from the six bays on the chamfered front.
  const count=Math.max(1,Math.round(w.length/6))
  for(let j=0;j<count;j++){
   w.bar(j/count,(j+.13)/count,0,base,1,.55)
   w.bar((j+.49)/count,(j+.56)/count,bands[0],base,1,.38)
  }
 }
 // Recessed glass link between the shorter volumes. Vertical glass
 // extent from the KPF N768 photograph, between the adjoining cornices.
 mark(1)
 const connector=[[341,418],[382,418],[382,464],[341,464]].map(at)
 const linkTop=elevation(kpf,center(connector),367)
 // Transfer local rises relative to the same photographed podium edge.
 // Absolute heights from different cameras must not be subtracted.
 const linkBottom=base+elevation(kpf,center(connector),432)-elevation(kpf,center(connector),447)
 prism(connector,linkBottom,linkTop,14)
 fill(connector,linkBottom,2)
 const link=detail(connector,g)
 link.belt(linkTop-.55,linkTop,1)
 link.belt(linkBottom,linkBottom+.6,1)
 // Two paired supports under the bridge (KPF N768, 3x crop).
 for(const px of [537,562,605,625]){
  const t=(px-522)/(675-522)
  const u=341+(382-341)*t
  prism([[u-1,459],[u+1,459],[u+1,462],[u-1,462]].map(at),base,linkBottom,1)
 }
 for(const [i,p] of [D,W,E].entries()){
  mark(i)
  const [x,z]=center(p),h=heights[i],tall=i===0
  const short=['D Blok','E/F · Batı','E/F · Doğu'][i]
  metadata.push({short,name:['D Blok','E/F batı kulesi','E/F doğu kulesi'][i],x,z,h,
   photo:tall?'ziraat':'west',camera:tall?'ziraat':'west',az:[-1.42,-1.01,2.83][i],
   envelope:p,derived:true,focus:['12%','47%','43%'][i],
   note:tall?'28 katlı kule. Çatı köşeleri Ziraat yönündeki fotoğraftan okundu.':
    '17 katlı ikizlerden biri. E ve F harflerinin hangi yapıya ait olduğu doğrulanamadı.',
   check:['Batı fotoğrafı ve KPF hava çekimiyle karşılaştırıldı.','Batı fotoğrafında taban ile saçak arasındaki fark kullanıldı.','Batıdan büyük ölçüde örtülüyor. Üst kot KPF hava çekiminden çıkarıldı.'][i]})
  const crown=tall?elevation(ziraat,D[0],429):i===1?rise(291):elevation(kpf,E[2],357)
  const threshold=tall?base:base+elevation(kpf,center(p),i===1?448:440)
   -elevation(kpf,center(p),i===1?455:445)
  if(threshold>base){
   prism(scaled(p,.9),base,threshold,2)
   prism(scaled(p,1.01),threshold-.4,threshold,1)
  }
  const bottom=Math.max(base,threshold)
  prism(p,bottom,crown,11)
  const body=detail(p,g)
  // The long side has 19 visible glazed courses on D and nine on
  // each shorter tower. These are cladding rows, not storey counts.
  const rows=tall?[429,450,472,494,517,540,563,586,610,634,658,683,708,734,760,786,812,839,865,890]:
   [357,366,375,384,393,402,411,420,429,438]
  for(const row of rows){
   const y=crown-(row-rows[0])/(rows.at(-1)-rows[0])*(crown-bottom)
   body.belt(y-.23,y+.22,3,.19)
  }
  for(const w of body.walls){
   w.bar(0,.023,bottom,crown,2)
   w.bar(.977,1,bottom,crown,2)
  }
  // Recessed rooftop plant enclosure with an overhanging light parapet.
  const roof=scaled(p,.85)
  prism(roof,crown,h,3)
  prism(scaled(p,1.035),crown-.48,crown+.25,1)
  prism(scaled(p,.93),h-.55,h,1)
  for(const w of detail(roof,g).walls){
   for(let j=0;j<8;j++)w.bar(j/8,(j+.13)/8,crown,h,1)
  }
 }
 return metadata
}
