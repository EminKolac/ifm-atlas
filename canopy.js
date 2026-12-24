import * as T from 'three'
// Each point represents one remote-sensing pixel, not an individual tree.
export async function canopy(scene,map,uni){
 const response=await fetch('./crowns.bin')
 if(!response.ok)throw Error('Taç örtüsü verisi')
 const raw=new Int16Array(await response.arrayBuffer())
 if(raw.length%3)throw Error('Eksik taç kaydı')
 const vertices=new Float32Array(raw.length),height=new Float32Array(raw.length/3)
 for(let i=0;i<raw.length;i+=3){
  const x=raw[i]/10,z=raw[i+2]/10,h=raw[i+1]/10
  vertices[i]=x;vertices[i+1]=map.elevation(x,z)+h;vertices[i+2]=z
  height[i/3]=h
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(vertices,3))
 geometry.setAttribute('h',new T.BufferAttribute(height,1))
 const viewport=new T.Vector4(),pixels={value:1}
 const points=new T.Points(geometry,new T.ShaderMaterial({
  uniforms:{...uni,pixels},
  vertexShader:`
   uniform float pixels;
   attribute float h;
   varying float height,dist;
   void main(){
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    dist=isOrthographic?450.:gl_Position.w;
    gl_PointSize=clamp(pixels*projectionMatrix[1][1]*.78/gl_Position.w,1.,28.);
    height=h;
   }`,
  fragmentShader:`
   uniform float day,night,evidence;
   varying float height,dist;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=dot(p,p);
    if(r>1.)discard;
    float l=.84+.24*sqrt(1.-r)-.15*p.x-.19*p.y;
    vec3 c=mix(vec3(.21,.30,.13),vec3(.37,.51,.21),smoothstep(3.,14.,height))*l;
    if(evidence>.5)c=vec3(.32,.9,.45)*l;
    vec3 haze=mix(mix(vec3(.97,.74,.62),vec3(.78,.87,.93),day),vec3(.095,.14,.26),night);
    gl_FragColor=vec4(mix(c*(1.-.67*night),haze,1.-exp(-max(0.,dist-650.)*.0013)),1.);
   }`
 }))
 points.onBeforeRender=renderer=>{pixels.value=renderer.getCurrentViewport(viewport).w}
 scene.add(points)
}
