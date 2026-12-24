export function vakif({p,h,index,x,z,plinth},g){
 const {fill,surface,quad}=g
   const {PI,sin,cos}=Math
   // Eight-point plan described by IFC. Width ratios from the two photographed outlines.
   const [rx,rz]=[0,1].map(k=>(Math.max(...p.map(a=>a[k]))-Math.min(...p.map(a=>a[k])))/2)
   const baseRadius=Math.max(...plinth.map(([u])=>Math.abs(u-x)))/rx
   const levels=index===5?[[0,1],[.26,.74],[.53,.63],[.75,.69],[1,.80]]:[[0,baseRadius],[.25,1],[.52,.69],[.75,.73],[1,.84]]
   const section=s=>Array.from({length:16},(_,j)=>{
    const angle=j*PI/8,r=s*(j%2?.9:1)
    return [x+cos(angle)*rx*r,z+sin(angle)*rz*r]
   })

   for(let i=1;i<levels.length;i++){
    const [t,r]=levels[i-1],[T,R]=levels[i]
    surface(section(r),section(R),h*t,h*T,t,T)
   }
   // vakif.jpg and dogu.jpg. Diagonal members follow each changing
   // profile. Split at profile breaks so ribbons stay on the glass.
   const rows=index===5?[1168,873,595,334,89]:[1177,900,625]
   const marks=rows.map(y=>(rows[0]-y)/(rows[0]-rows.at(-1)))
   for(let n=1;n<marks.length;n++){
    const lo=marks[n-1],hi=marks[n]
    for(let l=1;l<levels.length;l++){
     const [a,A]=levels[l-1],[b,B]=levels[l]
     const t=Math.max(lo,a),u=Math.min(hi,b)
     if(t>=u)continue
     const edge=y=>section(A+(B-A)*(y-a)/(b-a)+.007)
     const bottom=edge(t),top=edge(u)
     for(let j=0;j<16;j++){
      const mix=(polygon,f)=>polygon[j].map((v,i)=>v+(polygon[(j+1)%16][i]-v)*f)
      for(const sign of [1,-1]){
       const at=y=>.5+sign*((y-lo)/(hi-lo)-.5)
       const strip=(polygon,y,d)=>mix(polygon,Math.max(0,Math.min(1,at(y)+d)))
       quad(strip(bottom,t,-.012),strip(bottom,t,.012),strip(top,u,.012),strip(top,u,-.012),t*h,u*h,3)
      }
     }
    }
   }
   fill(section(levels.at(-1)[1]),h,6)

}
