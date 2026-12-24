import {detail} from './details.js'
export function ziraat({p,h,index,x,z},g){
 const {surface,quad,pos,v,indices,kind}=g
   // The inner crease sits below the outer wings (IFC towers of Istanbul).
   const depth=h*(index===1?60/805:27/564)
   surface(p,p,0,h-depth,0,1)
   const extent=Math.max(...p.map(([u,v])=>Math.abs((u-x)-(v-z))))
   const tip=([u,v])=>h-depth+depth*Math.abs((u-x)-(v-z))/extent
   for(let i=0;i<p.length;i++){
    const A=p[i],B=p[(i+1)%p.length],n=kind.length
    quad(A,B,B,A,h-depth,h,5)
    pos[(n+2)*3+1]=tip(B);pos[(n+3)*3+1]=tip(A)
    v(A,tip(A),0,0,6);v(B,tip(B),1,0,6);v([x,z],h-depth,0,1,6);indices.push(n+4,n+5,n+6)
   }

   // ikiz.jpg. Visible horizontal edges down to the podium.
   const rows=index===1?
    [154,171,190,211,232,253,275,296,318,340,362,385,407,431,454,477,501,525,550,574,600,625,651,677,704,731,758,786,814,843,872,902,933,964,996,1028,1061,1095,1129,1164,1199]:
    [483,500,518,537,557,577,597,617,637,658,679,701,723,745,767,789,812,835,858,882,906,930,955,980,1005,1031,1057,1083,1110,1137,1164,1192]
   const {belt}=detail(p,g)
   for(const row of rows){
    const y=(h-depth)*(1-(row-rows[0])/(rows.at(-1)-rows[0]))
    belt(y,y+(h-depth)*3/(rows.at(-1)-rows[0]),2,.26)
   }

}
