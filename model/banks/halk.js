import {detail} from './details.js'
export function halk({p,h,index},g){
 const {prism,surface}=g
   const cap=index===3?h*30/680:h*19/425

   prism(p,h-cap,h,5)

   // south.jpg + north.jpg, separations between the dark equipment bands.
   const {walls,belt}=detail(p,g)
   const bands=index===3?[[422,445],[543,566],[675,699],[817,845]]:[[545,559],[620,635],[698,714]]
   const top=index===3?273:424,base=index===3?967:884
   const H=y=>h*(base-y)/(base-top)
   let upper=h-cap
   for(const [a,b] of bands){
    surface(p,p,H(a),upper,0,1)
    upper=H(b)
    prism(p,H(b),H(a),2,p,0)
    belt(H(b),H(a),2,.22)
    belt(H(a),H(a-3),3,.46)
    belt(H(b+3),H(b),3,.46)
   }
   surface(p,p,0,upper,0,1)
   for(const face of walls){
    face.bar(0,.045,0,h,1,.58)
    face.bar(.955,1,0,h,1,.58)
    const cols=index===3?[334,346,359,373,387,401,415,431]:[73,85,97,109,121,133,145]
    const span=cols.at(-1)-cols[0]
    for(const px of cols.slice(1,-1)){
     const u=(px-cols[0])/span
     face.bar(u-.009,u+.009,0,h-cap,3,.25)
    }
   }

}
