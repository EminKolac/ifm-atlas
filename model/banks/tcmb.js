import {detail} from './details.js'
export function tcmb({p,h,x,z,scale},g){
 const {prism,ring,surface}=g
   // Relative break points digitised from the north view, y=103 (tip) to y=884 (foot).
   const H=y=>h*(884-y)/(884-103)
   surface(p,p,0,H(354),0,1)
   prism(scale(.96),H(354),H(283),14)
   prism(scale(1.015),H(283),H(276),6)
   prism(scale(.87),H(276),H(247),4)
   for(let j=0;j<15;j++){
    const s=.90-j*.056
    prism(scale(s),H(247-j*7.6),H(247-(j+1)*7.6),12,scale(s-.034),6)
   }
   prism(ring(x,z,1.2,1.2,8),H(133),h,6,ring(x,z,.18,.18,8))

   // merkez.jpg, long side x=315..525. Two groups of narrow piers
   // frame a wide central window. north.jpg gives the transverse belt.
   const {walls,belt}=detail(p,g)
   for(const face of walls){
    if(face.length<16)continue
    for(const [left,right] of [[315,327],[336,339],[347,350],[358,361],[369,383],[445,459],[468,471],[479,482],[490,493],[503,506],[513,525]]){
     face.bar((left-315)/210,(right-315)/210,0,H(354),1,.42)
    }
   }
   belt(H(610),H(606),1,.62)
   belt(H(355),H(351),1,.62)
   const band=detail(scale(.96),g)
   for(const y of [345,336,327,318,309,300,291])band.belt(H(y+2),H(y),1,.26)
   for(const face of detail(scale(.87),g).walls){
    if(face.length<16)continue
    for(const px of [341,357,374,391,408,425,442,459,476,493,510])
     face.bar((px-340)/174,(px-337)/174,H(276),H(247),1,.35)
   }

}
