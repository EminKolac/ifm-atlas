// Export the model's own registration, with no imagery or inferred altitudes.
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const xy=([x,z])=>[+(29.109+x/84135).toFixed(7),+(41.001-z/111060).toFixed(7)]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const credit='İFM Atlas · © OpenStreetMap katkıcıları (ODbL) · SP Architects vaziyet planı'
export async function exportEarth(map,offices){
 const points=[],rings=[],features=[]
 for(const t of [...map.towers,...offices]){
  const center=xy([t.x,t.z])
  const path=(t.envelope??map.blocks.find(([id])=>id===t.osm)[2]).map(xy)
  const area=path.reduce((sum,[x,y],i)=>{
   const [u,v]=path[(i+1)%path.length]
   return sum+x*v-y*u
  },0)
  assert(Math.abs(area)>1e-12)
  if(area<0)path.reverse()
  path.push(path[0])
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
