// All grids are north-up. Local coordinates have the same orientation as the OSM extract.
export async function loadMap(reader){
 const read=reader??(async(name,Type)=>{
  const res=await fetch('./'+name)
  if(!res.ok)throw Error(name)
  return Type?new Type(await res.arrayBuffer()):res.json()
 })
 const [map,dem,cover,context,plan,towers,photos,reflectance,skyline]=await Promise.all([read('map.json'),read('dem.bin',Int16Array),read('cover.bin',Uint8Array),read('context.json'),read('plan.json'),read('towers.json'),read('photos.json'),read('reflectance.bin',Uint8Array),read('skyline.json')])
 // Keep the raw extracts independent. Replace only reviewed conflicts.
 const cuts=new Map(skyline.cuts.map(([i,original,parts])=>{
  if(JSON.stringify(context[i][1])!==JSON.stringify(original))throw Error('Stale Microsoft footprint '+i)
  return [i,parts.map(p=>[0,p])]
 }))
 const buildings=new Map(skyline.buildings.map(b=>[b.way,b]))
 for(const b of buildings.values()){
  const existing=map.blocks.find(row=>row[0]===b.way)
  if(existing){
   if(existing[1]||JSON.stringify(existing[2])!==JSON.stringify(b.ring))throw Error('Conflicting height '+b.way)
   existing[1]=b.height
  }else map.blocks.push([b.way,b.height,b.ring,b.levels])
 }
 function elevation(x,z){
  const a=Math.min(159.999,Math.max(0,80+x/25)),b=Math.min(159.999,Math.max(0,80+z/25))
  const i=Math.floor(a)+161*Math.floor(b),s=a%1,t=b%1
  const y=((dem[i]*(1-s)+dem[i+1]*s)*(1-t)+(dem[i+161]*(1-s)+dem[i+162]*s)*t)/10
  // Blend the campus deck into the smoothed DSM near its perimeter.
  const u=.71*x+.704*z,v=.71*z-.704*x
  let f=Math.max(0,Math.min(1,Math.max(Math.abs(u)-310,Math.abs(v+75)-133)/70))
  return (y-83.9)*f*f*(3-2*f)
 }
 for(const t of towers){
  const p=map.blocks.find(([id])=>t.osm===id)[2]
  ;[t.x,t.z]=[0,1].map(i=>(Math.min(...p.map(a=>a[i]))+Math.max(...p.map(a=>a[i])))/2)
  // SP Architects roof centres in the original 1920 × 1014 plan.
  // Preserve the unmodified OSM boundaries for maps and reference alignment.
  const centre={
   1132948418:[(4580+304)/6,(3010+545)/6],
   922036226:[865+628/4,575+255/4]
  }[t.osm]
  if(centre){
   const [a,b,c,d]=plan.transform,[u,v]=centre
   const x=a*u-b*v+c,z=b*u+a*v+d
   t.envelope=p.map(([i,j])=>[i+x-t.x,j+z-t.z])
   t.x=x;t.z=z
  }
 }
 return {...map,dem,context:context.flatMap((b,i)=>cuts.get(i)??[b]),buildings,plan,elevation,cover,towers,photos,reflectance}
}
