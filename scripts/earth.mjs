// Export the model's own registration, with no imagery or inferred altitudes.
import {writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const xy=([x,z])=>[+(29.109+x/84135).toFixed(7),+(41.001-z/111060).toFixed(7)]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const credit='İFM Atlas · © OpenStreetMap katkıcıları (ODbL) · SP Architects vaziyet planı'
function closeRing(path){
  const area=path.reduce((sum,[x,y],i)=>{
   const [u,v]=path[(i+1)%path.length]
   return sum+x*v-y*u
  },0)
  assert(Math.abs(area)>1e-12)
  if(area<0)path.reverse()
  path.push(path[0])
}
export async function exportEarth(map,offices){
 const points=[],rings=[],features=[]
 for(const t of [...map.towers,...offices]){
  const center=xy([t.x,t.z])
  const path=(t.envelope??map.blocks.find(([id])=>id===t.osm)[2]).map(xy)
  closeRing(path)
  const source=t.osm?'https://www.openstreetmap.org/way/'+t.osm:'https://spdo.com.tr/project/istanbul-financial-center/'
  const note='Modeldeki konum ve yatay sınır. Kadastro veya ölçülmüş çatı kotu içermez.'
  const name=esc(t.name),description=esc([note,t.check||t.note,source,credit].join(' '))
  const place=geometry=>'<Placemark><name>'+name+'</name><description>'+description+'</description>'+geometry+'</Placemark>'
  points.push(place('<Point><coordinates>'+center.join(',')+'</coordinates></Point>'))
  rings.push(place('<styleUrl>#outline</styleUrl><Polygon><outerBoundaryIs><LinearRing><coordinates>'+path.map(p=>p.join(',')).join(' ')+'</coordinates></LinearRing></outerBoundaryIs></Polygon>'))
  features.push({type:'Feature',properties:{name:t.name,osm:t.osm??null,source,center,note,credit},geometry:{type:'Polygon',coordinates:[path]}})
 }
 const kml=`<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document>
<name>İFM Atlas</name><description>${credit} · https://www.openstreetmap.org/copyright</description>
<Style id="outline"><LineStyle><color>ff0066ff</color><width>2</width></LineStyle><PolyStyle><fill>0</fill></PolyStyle></Style>
<Folder><name>Yapılar</name>${points.join('\n')}</Folder>
<Folder><name>Model sınırları</name>${rings.join('\n')}</Folder>
</Document></kml>`
 await writeFile('public/ifm.kml',kml)
 await writeFile('public/ifm.geojson',JSON.stringify({type:'FeatureCollection',features}))
}

// Separate from building boundaries so GIS tools can filter the plan layer.
export async function exportGardens(transform){
 const {gardens,gardenPoint}=await import('../model/gardens.js')
 const features=[]
 for(const [frame,group] of Object.entries(gardens)){
  const locate=p=>xy(gardenPoint(p,frame,transform))
  const feature=(kind,name,geometry)=>features.push({type:'Feature',geometry,
   properties:{frame,kind,name,credit,source:'https://spdo.com.tr/project/istanbul-financial-center/'}})
  for(const kind of ['beds','paving']){
   for(const [i,polygon] of group[kind].entries()){
    const ring=polygon.map(locate)
    closeRing(ring)
    feature(kind,frame+'-'+kind+'-'+(i+1),{type:'Polygon',coordinates:[ring]})
   }
  }
  for(const [name,p,q] of group.paths)feature('walk',name,{type:'LineString',coordinates:[locate(p),locate(q)]})
 }
 await writeFile('public/gardens.geojson',JSON.stringify({type:'FeatureCollection',features}))
}

// These wings are interpreted envelopes. Keep them apart from mapped towers.
export async function exportHalk(map,cameras){
 const {wings}=await import('../model/banks/halk-podium.js')
 const {towers,sources}=JSON.parse(await readFile('model/register.json'))
 const features=[]
 for(const index of [3,4]){
  const tower=map.towers[index],record=towers[tower.osm]
  for(const [j,{ring,roof}] of wings(map,index,cameras).entries()){
   const path=ring.map(xy)
   closeRing(path)
   const photo=index===4?'north':j?'south':'ziraat'
   const properties={
    name:tower.short+' · '+(j+1),tower:tower.osm,ground:record.groundId,
    source:'https://www.openstreetmap.org/way/'+record.groundId,
    plan:sources.halk2022+'#page='+(index===4?55:52),
    photo:'https://commons.wikimedia.org/wiki/File:'+map.photos[photo][1],
    roofApproxM:+roof.toFixed(1),datum:'Model plaza zemini',
    note:'Kısmi podyum. Sınır plan yorumudur. Yükseklik fotoğraftan hesaplandı.',
    credit:'© OpenStreetMap katkıcıları (ODbL) · Halk GYO · '+map.photos[photo][0]
   }
   features.push({type:'Feature',properties,geometry:{type:'Polygon',coordinates:[path]}})
  }
 }
 await writeFile('public/halk-podiums.geojson',JSON.stringify({type:'FeatureCollection',features}))
}
