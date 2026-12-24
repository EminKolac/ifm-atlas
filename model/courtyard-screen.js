// Native 5272 × 3948 west still. Coordinates relative to (680,1380).
// The wide wall is bounded by x=44 and x=530. A separate glazed strip
// breaks the stone spandrels. Keep the two six-bay wings asymmetric.
const fraction=x=>(x-44)/(530-44)
export const cuts=[0,fraction(230),fraction(351),1]
export function cornerScreen(w,lo,hi,roof){
 const level=y=>hi-(hi-lo)*(y-142)/(636-142)
 for(const [left,right,centres] of [
  [44,230,[52,86,112,140,165,191,221]],
  [351,530,[359,390,414,438,461,492,525]]
 ]){
  for(const x of centres){
   const top=left===351?roof:hi
   w.bar(fraction(x-5),fraction(x+5),lo,top,1,.4)
  }
  for(const y of [205,312,365,471,525]){
   w.bar(fraction(left),fraction(right),level(y+5),level(y-5),1,.32)
  }
 }
 // The right attic has open slots above the window head.
 w.bar(cuts[2],1,roof-.38,roof,1,.43)
 for(const x of [247,263,278,293,308,324,339]){
  w.bar(fraction(x-1),fraction(x+1),lo,hi,2,.12)
 }
}
