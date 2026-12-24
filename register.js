import data from './model/register.json'
const $=id=>document.getElementById(id)
function link(title,href){
 const a=document.createElement('a')
 a.textContent=title+' ↗';a.href=href;a.target='_blank';a.rel='noopener'
 return a
}
export function records(towers){
 const {sources}=data
 const panel=$('record')
 const nav=$('recordLinks')
 let current
 $('recordButton').onclick=()=>{
  const t=current,d=data.towers[t.osm]
  $('recordTitle').textContent=t.name
  if(t.externalPhoto){
   $('recordHeight').textContent='Plandan çatı açıklığı · ≈ '+Math.round(t.span)+' m'
   $('recordDescription').textContent=t.note
   $('recordCheck').textContent=t.check
   nav.replaceChildren(link('Steel Mühendislik · Cepheler',t.externalPhoto),link('Yamaner · Taşıyıcı sistem','https://www.yamanergrup.com/istanbul-finans-merkezi-camii/'),link('SP Architects · Yerleşim planı','https://spdo.com.tr/project/istanbul-financial-center/'),link('OSM · Dış sınır','https://www.openstreetmap.org/way/'+t.osm))
   panel.showModal()
   return
  }
  if(t.derived){
   $('recordHeight').textContent='Fotoğraftan çıkarılan kot · ≈ '+Math.round(t.h)+' m'
   $('recordDescription').textContent=t.note
   $('recordCheck').textContent=t.check+' Kotlar plaza düzlemine göredir. Resmî yükseklik ölçümü yok.'
   if(t.region==='east'){
    nav.replaceChildren(link('OSM · '+t.osm,'https://www.openstreetmap.org/way/'+t.osm),link('SP Architects · Yerleşim planı','https://spdo.com.tr/project/istanbul-financial-center/'),link('2024 · Doğu','https://commons.wikimedia.org/wiki/File:Vakıfbank_genel_müdürlüğü.jpg'),link('2025 · Güney','https://commons.wikimedia.org/wiki/File:Vakıf_Bank_Headquarters_Tower.jpg'),link('Geniş açı · 2025','https://commons.wikimedia.org/wiki/File:Istanbul_Finance_Center_skyscraper_area.jpg'))
   }else if(t.region==='north'){
    nav.replaceChildren(link('OSM · '+t.osm,'https://www.openstreetmap.org/way/'+t.osm),link('SP Architects · Yerleşim planı','https://spdo.com.tr/project/istanbul-financial-center/'),link('Batı · 2023','https://commons.wikimedia.org/wiki/File:IFM_Görsel.jpg'))
    if(t.photo==='north'||t.osm===1312251986)nav.append(link('Kuzeydoğu · 2024','https://commons.wikimedia.org/wiki/File:Finans_Merkezi.jpg'))
   }else nav.replaceChildren(link('İFM · D, E ve F blokları',sources.ifm),link('SP Architects · Yerleşim planı','https://spdo.com.tr/project/istanbul-financial-center/'),link('KPF · Hava fotoğrafı','https://www.kpf.com/project/ziraat-bank-headquarters'))
   panel.showModal()
   return
  }
  $('recordHeight').textContent=t.h.toLocaleString('tr-TR')+' m'
  $('recordDescription').textContent=d.profile||('Ada/parsel '+d.parcel+' · '+d.total+' kat. '+d.basements+' bodrum, zemin, '+d.podium+' podyum ve '+d.upper+' kule katı. Yapı kullanma izni '+d.certificate+'.')
  $('recordCheck').textContent=d.check
  nav.replaceChildren(link('Kule sınırı · OSM '+t.osm,'https://www.openstreetmap.org/way/'+t.osm),link('İFM · Bloklar',sources.ifm),link('Yükseklik · Skyscraper Center','https://www.skyscrapercenter.com/building/'+t.link))
  if([1132948418,1132948419].includes(t.osm))nav.append(link("Ziraat GYO · Kat alanları, s. 33–34",sources.ziraat+"#page=33"),link("KPF · Mimari ve fotoğraflar","https://www.kpf.com/project/ziraat-bank-headquarters"))
  if([922036225,922036226].includes(t.osm)){
   nav.append(link('Bazayı yakından gör','?way='+t.osm+'&base=1'),link('Werner Sobek · Baza ve cepheler',sources.sobek))
   if(t.osm===922036226)nav.append(link('Vakıf GYO · B Blok, s. 19 ve 29',sources.vakifB+'#page=29'))
  }
  if(d.groundId){
   nav.append(link('Podyum sınırı · OSM '+d.groundId,'https://www.openstreetmap.org/way/'+d.groundId))
   const url='?way='+t.osm+'&wing='
   if(t.osm===883278828)nav.append(link('Batı kanadı',url+'1'),link('Güney kanadı',url+'2'))
   else nav.append(link('Podyumu yakından gör',url+'1'))
  }
  if(d.parcel)nav.append(link('Halk GYO · Kat dağılımı, s. 10',sources.halk2026+'#page=10'),link('Kullanma izni, s. 22',sources.halk2026+'#page=22'),link('Tip kat planı, PDF s. '+d.planPage,sources.halk2022+'#page='+d.planPage))
  panel.showModal()
 }
 for(const [key,n] of data.offices){
  const dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.textContent=key;dd.textContent=n
  $('otherBlocks').append(dt,dd)
 }
 $('otherSource').href=sources.ifm
 return i=>{
  current=towers[i-1]
  $('recordButton').hidden=!current
 }
}
