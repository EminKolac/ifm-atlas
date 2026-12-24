// The two polylines run along the edges of the mapped deck. A common
// station grid preserves bends while stitching the two sides together.
import source from './decks.json' with {type:'json'}
export const decks=source.decks
export const lines=new Map(source.lines.map(r=>[r.index,r]))
const onDeck=new Set(decks.flatMap(d=>d.roads))
export const covered=index=>onDeck.has(lines.get(index)?.id)
const blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function rail(points){
 const along=[0]
 for(let i=1;i<points.length;i++)along.push(along.at(-1)+distance(points[i],points[i-1]))
 const length=along.at(-1),marks=along.map(x=>x/length)
 function at(t){
  const i=marks.findIndex((v,j)=>j&&v>=t)
  return blend(points[i-1],points[i],(t-marks[i-1])/(marks[i]-marks[i-1]))
 }
 return {length,marks,at}
}
export function section(deck,map){
 const rails=deck.edges.map(side=>rail(side.map(i=>deck.ring[i])))
 const span=(rails[0].length+rails[1].length)/2
 const mid=t=>blend(rails[0].at(t),rails[1].at(t),.5)
 const ends=[0,1].map(t=>map.elevation(...mid(t)))
 const linear=t=>ends[0]+t*(ends[1]-ends[0])
 // OSM layer orders roads. It is never converted to metres. The small
 // offset is for readability over the terrain mesh and linework.
 const at=t=>{
  const pair=rails.map(r=>r.at(t))
  const y=Math.max(linear(t),...pair.map(p=>map.elevation(...p)),map.elevation(...mid(t)))+.57
  return {pair,y}
 }
 const links=source.lines.filter(l=>deck.roads.includes(l.id))
 const single=links.length===1?links[0]:null
 const laneCount=single?.lanes
 const foot=single&&map.roads[single.index][1]==='footway'
 const kind=foot?39:laneCount===2?40:laneCount===3?41:38
 const width=distance(...at(.5).pair)
 return {at,span,width,mid,rails,kind,laneCount,foot}
}
export function bridgeGeometry(map,{v,indices,kind}){
 for(const deck of decks){
  const {at,span,rails,kind:material}=section(deck,map)
  const n=Math.ceil(span/5)
  const grid=[...new Set([...rails.flatMap(r=>r.marks),...Array.from({length:n+1},(_,i)=>i/n)])].sort((a,b)=>a-b)
  for(const [i,t] of grid.entries()){
   const {pair,y}=at(t)
   const j=kind.length
   // Vertices 0,1 are the top. 2,3 are a graphical edge, not a
   // structural depth or a measured underside.
   for(const drop of [0,.21])for(const side of [0,1])v(pair[side],y-drop,t*span,side,material)
   if(i){
    indices.push(j-4,j-3,j,j,j-3,j+1)
    for(const u of [j,j+1])indices.push(u-4,u,u+2,u-4,u+2,u-2)
   }
  }
 }
}
export function deckAt({x,z}){
 return decks.find(({ring})=>{
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j]
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
  }
  return inside
 })
}

// Use the adjacent deck width as a map symbol out to the next way
// boundary. No independent width survey exists for the approaches.
export const approaches=new Map(source.approaches.map(a=>[a.index,a]))
export function approachGeometry(map,{v,kind,indices}){
 for(const item of approaches.values()){
  const deck=decks.find(d=>d.id===item.deck)
  const {at,mid}=section(deck,map)
  const p=map.roads[item.index][2].slice()
  const [end,reverse]=[[0,false],[0,true],[1,false],[1,true]].map(([t,r])=>
   [t,r,distance(mid(t),p.at(r?-1:0))]).sort((a,b)=>a[2]-b[2])[0]
  if(reverse)p.reverse()
  const start=at(end)
  p[0]=mid(end)
  const width=distance(...start.pair)
  let along=0
  function pair(i){
   const [x,z]=p[i]
   const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)]
   const scale=width/(2*distance(a,b)),dx=(b[1]-a[1])*scale,dz=(a[0]-b[0])*scale
   return [[x+dx,z+dz],[x-dx,z-dz]]
  }
  let prev=start.pair
  if(distance(prev[0],pair(0)[1])<distance(prev[0],pair(0)[0]))prev=[prev[1],prev[0]]
  const material=item.lanes==='2'?44:43
  prev.forEach((pt,l)=>v(pt,start.y,0,l,material))
  for(let i=1;i<p.length;i++){
   const next=pair(i),length=distance(p[i],p[i-1]),n=Math.ceil(length/5)
   for(let j=1;j<=n;j++){
    const k=kind.length
    for(const l of [0,1]){
     const q=blend(prev[l],next[l],j/n)
     v(q,map.elevation(...q)+.25,along+length*j/n,l,material)
    }
    indices.push(k-2,k-1,k,k,k-1,k+1)
   }
   along+=length
   prev=next
  }
 }
}
