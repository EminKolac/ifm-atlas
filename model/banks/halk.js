import {detail} from './details.js'
export function halk({p,h,index},g){
 const {prism,surface}=g
 // The two intermediate OSM nodes connect to the podium. They are not
 // additional corners on the upper floors (Halk GYO 2022, PDF p. 53).
 const A=index===3
 if(A)p=[p[0],p[2],p[3],p[5]]
 const cap=A?h*30/680:h*19/425
 prism(p,h-cap,h,5)
 // south.jpg and north.jpg. Screen-space limits of equipment bands.
 const {walls}=detail(p,g)
 const bands=A?[[422,445],[543,566],[675,699],[817,845]]:[[545,559],[620,635],[698,714]]
 const top=A?273:424,base=A?967:884
 const H=y=>h*(base-y)/(base-top)
 let upper=h-cap
 for(const [a,b] of bands){
  surface(p,p,H(a),upper,0,1)
  upper=H(b)
  surface(p,p,H(b),H(a),0,1)
  for(const [i,wall] of walls.entries()){
   if(A&&i%2===1)continue
   wall.bar(0,1,H(b),H(a),2,.22)
   wall.bar(0,1,H(a),H(a-3),3,.46)
   wall.bar(0,1,H(b+3),H(b),3,.46)
  }
 }
 surface(p,p,0,upper,0,1)
 for(const [i,face] of walls.entries()){
  const end=A&&i%2===1
  face.bar(0,.045,0,h,1,.58)
  face.bar(.955,1,0,h,1,.58)
  // The narrow west face has uninterrupted vertical piers. The long
  // south face instead has a recessed dark bay and grouped glass panels.
  const cols=end?[228,236,244,252,260,268,276,284,292]:A?[334,346,359,373,387,401,415,431]:[73,85,97,109,121,133,145]
  const span=cols.at(-1)-cols[0]
  for(const px of cols.slice(1,-1)){
   const u=(px-cols[0])/span
   face.bar(u-.009,u+.009,0,h-cap,end?1:3,.25)
  }
  if(A&&!end){
   // south.jpg, x=298..334 of the x=298..436 face at roof level.
   const bay=(334-298)/(436-298)
   face.bar(1-bay,1,0,h-cap,2,.53)
   for(const px of [299,304,309,314,319,324,329,334]){
    const u=1-(px-298)/(436-298)
    face.bar(u-.006,u+.006,0,h-cap,1,.62)
   }
  }
 }
}
