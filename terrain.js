// All grids are north-up. Local coordinates have the same orientation as the OSM extract.
export async function loadMap(){
 const read=async(name,Type)=>{
  const res=await fetch('./'+name)
  if(!res.ok)throw Error(name)
  return Type?new Type(await res.arrayBuffer()):res.json()
 }
 const [map,dem,cover,trees,context,plan]=await Promise.all([read('map.json'),read('dem.bin',Int16Array),read('cover.bin',Uint8Array),read('canopy.json'),read('context.json'),read('plan.json')])
 function elevation(x,z){
  const a=Math.min(159.999,Math.max(0,80+x/25)),b=Math.min(159.999,Math.max(0,80+z/25))
  const i=Math.floor(a)+161*Math.floor(b),s=a%1,t=b%1
  const y=((dem[i]*(1-s)+dem[i+1]*s)*(1-t)+(dem[i+161]*(1-s)+dem[i+162]*s)*t)/10
  // Blend the campus deck into the smoothed DSM near its perimeter.
  const u=.71*x+.704*z,v=.71*z-.704*x
  let f=Math.max(0,Math.min(1,Math.max(Math.abs(u)-310,Math.abs(v+75)-133)/70))
  return (y-83.9)*f*f*(3-2*f)
 }
 return {...map,dem,trees,context,plan,elevation,cover}
}
