// Intersect an OSM plan with a strip along its long direction.
function clip(ring,distance){
 const result=[]
 for(const [i,a] of ring.entries()){
  const b=ring[(i+1)%ring.length],x=distance(a),y=distance(b)
  if(x>=0)result.push(a)
  if(x*y<0)result.push(a.map((v,k)=>v+(b[k]-v)*x/(x-y)))
 }
 return result
}

// Artemco, Andromeda_Gold.jpg at 500 x 800. The two edges converge
// near row -717. This is a stitched panorama, so heights are approximate.
function gold(p,base,ground,h,{quad,fill}){
 const [x,z]=p[0],dx=p[5][0]-x,dz=p[5][1]-z
 const u=([a,b])=>((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)
 const depth=([a,b])=>(b-z)*dx-(a-x)*dz
 const level=row=>(712-row)/(712-14)*(14+717)/(row+717)
 function slice(left,right,bottom,top){
  const ring=clip(clip(p,q=>u(q)-left),q=>right-u(q))
  const lo=bottom===712?ground:base+level(bottom)*h,hi=base+level(top)*h
  for(const [i,a] of ring.entries()){
   const b=ring[(i+1)%ring.length]
   const front=depth(a)>dx*22&&depth(b)>dx*22&&Math.abs(u(b)-u(a))>.01
   quad(a,b,b,a,lo,hi,front?67:68,u(b)-u(a),level(top)-level(bottom),u(a),level(bottom))
  }
  fill(ring,hi,68)
 }
 // Openings are measured across the rectified image width. The
 // upper dark inset is retained on the surface, not cut through.
 slice(0,.45,712,408)
 slice(.55,1,712,408)
 slice(0,1,408,333)
 slice(0,.45,333,178)
 slice(.55,1,333,178)
 slice(0,1,178,53)
 slice(0,.23,53,33)
 slice(.75,1,53,37)
 slice(0,.11,33,14)
 slice(.89,1,37,14)
 // Soffits across the openings.
 const middle=clip(clip(p,q=>u(q)-.45),q=>.55-u(q))
 for(const row of [408,178])fill(middle,base+level(row)*h,68)
}

export function skylineBuilding(b,p,level,ground,g){
 if(b.way===462300705)return gold(p,level,ground,b.height,g)
 if(b.way===399341138){
  // Maurice Flesier, Palladium_Tower.jpg, photographed from SE.
  // The extra OSM node on the east edge is not a facade break.
  const h=level+b.height
  const frac=Math.hypot(p[0][0]-p[4][0],p[0][1]-p[4][1])/Math.hypot(p[1][0]-p[4][0],p[1][1]-p[4][1])
  g.quad(p[3],p[4],p[4],p[3],ground,h,69)
  g.quad(p[4],p[0],p[0],p[4],ground,h,70,frac)
  g.quad(p[0],p[1],p[1],p[0],ground,h,70,1-frac,1,frac)
  for(const i of [1,2])g.quad(p[i],p[i+1],p[i+1],p[i],ground,h,71)
  g.fill(p,h,71)
 }else g.prism(p,ground,level+b.height,66,p,66)
}
