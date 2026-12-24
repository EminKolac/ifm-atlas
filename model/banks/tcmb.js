import {detail} from './details.js'

// Lift the row of a photographed junction on the front chamfer to its
// vertical line in the map. The camera coordinate convention is scripts/fit.py.
export function elevation({camera,size},[x,z],row){
 const [east,eye,south,az,tilt,f,shift]=camera
 const depth=(east-x)*Math.sin(az)+(south-z)*Math.cos(az)
 const q=(size[1]/2+shift-row)/f
 return eye+depth*(q+Math.tan(tilt))/(1-q*Math.tan(tilt))
}

export function tcmb({p:osm,h,x,z,scale:fromOSM,cameras,transform},g){
 const {prism,ring,surface}=g
 // SP Architects plan. Width of the stepped roof across the two axes,
 // 4x view at (865,402.5). Retain the orientation and chamfers of the OSM trace.
 const roofWidth=((446-250)+(461-269))/8*Math.hypot(...transform.slice(0,2))
 const span=k=>Math.max(...osm.map(q=>q[k]))-Math.min(...osm.map(q=>q[k]))
 const factor=roofWidth/((span(0)+span(1))/2)/.90
 const scale=s=>fromOSM(s*factor)
 const p=scale(1)
 // north.jpg. Right end of the nearest chamfer, not the tower centre.
 const H=(row,s=1)=>elevation(cameras.north,scale(s)[1],row)
 const shoulder=H(333),cornice=H(249,1.015),crown=H(216,.90)
 surface(p,p,0,shoulder,0,1)
 prism(scale(.96),shoulder,H(255),14)
 prism(scale(1.015),H(255),cornice,6)
 prism(scale(.87),cornice,crown,4)
 // north.jpg silhouette. Below the lantern the right edge jumps at
 // successive ledges. The upper part is narrower and more steeply pitched.
 const contour=[
  [255,391,519],[246,396,517],[238,401,514],[230,405,509],
  [223,411,504],[216,414,499],[209,419,494],[201,423,489],
  [194,428,484],[187,431,479],[181,436,475],[173,440,470],
  [168,443,466],[162,445,462],[156,448,460],[150,450,457],[144,451,456]
 ]
 const [,,,,tilt,f,shift]=cameras.north.camera
 // Horizontal metres per pixel at a constant horizontal camera distance
 // are proportional to 1/(cos(tilt)-q*sin(tilt)).
 const width=([row,left,right])=>(right-left)/(Math.cos(tilt)-(cameras.north.size[1]/2+shift-row)/f*Math.sin(tilt))
 const section=point=>.90*width(point)/width(contour[0])
 let y=crown
 for(let j=1;j<contour.length;j++){
  const point=contour[j],s=section(contour[j-1]),next=section(point)
  const top=elevation(cameras.north,[x,z],point[0])
  const lantern=point[0]===173
  // Ledge relief is a drawing convention. The two radii and the height
  // of the course come from the measured outline.
  const rim=j<=11?next+.25*(s-next):next
  prism(scale(s),y,top,lantern?4:12,scale(rim),6)
  if(lantern){
   for(const w of detail(scale(s),g).walls)w.bar(.46,.54,y,top,1,.12)
  }
  y=top
 }
 // The mast has two enlarged collars visible in north.jpg and merkez.jpg.
 const radius=px=>roofWidth*px/128/2
 const mast=r=>ring(x,z,radius(r),radius(r),12)
 const profile=[[144,5],[141,4],[138,5],[135,1],[132,3],[129,3],[126,1],[117,1],[103,1]]
 for(let j=1;j<profile.length;j++){
  const [row,r]=profile[j],[,R]=profile[j-1]
  const top=row===103?h:elevation(cameras.north,[x,z],row)
  prism(mast(R),y,top,6,mast(r))
  y=top
 }
 // merkez.jpg, long side x=315..525. Two groups of narrow piers
 // frame a wide central window. north.jpg gives the transverse belt.
 const {walls,belt}=detail(p,g)
 for(const face of walls){
  if(face.length<16)continue
  for(const [left,right] of [[315,327],[336,339],[347,350],[358,361],[369,383],[445,459],[468,471],[479,482],[490,493],[503,506],[513,525]]){
   face.bar((left-315)/210,(right-315)/210,0,shoulder,1,.42)
  }
 }
 belt(H(602),H(600),1,.62)
 belt(H(334),H(332),1,.62)
 const band=detail(scale(.96),g)
 for(const y of [321,312,303,294,285,276,267])band.belt(H(y+2),H(y),1,.26)
 for(const face of detail(scale(.87),g).walls){
  if(face.length<16)continue
  for(const px of [341,357,374,391,408,425,442,459,476,493,510])
   face.bar((px-340)/174,(px-337)/174,cornice,crown,1,.35)
 }

}
