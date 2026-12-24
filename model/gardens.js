// SP Architects SitePlan.jpg, 1920 × 1014. Both tracing frames are at
// 6x zoom. Points in the second frame were picked after rotating +45°.
// Coordinates are plan observations, not a site survey.
export function gardenPoint([x,y],frame,[a,b,c,d]){
 const [u,v]=frame==='north'
  ?[(3690+x)/6,(1410+y)/6]
  :[(4965+(x+y-920)/Math.SQRT2)/6,(2134+(y-x+180)/Math.SQRT2)/6]
 return [a*u-b*v+c,b*u+a*v+d]
}
export const gardens={
 north:{
  // Stop at the mapped podium. Do not continue planting onto its roof.
  paving:[
   [[10,216],[810,216],[810,267],[822,322],[10,322]],
   [[474,322],[824,322],[835,357],[835,396],[474,396]]
  ],
  beds:[
   [[14,220],[248,220],[250,256],[190,258],[183,263],[14,262]],
   [[382,229],[449,229],[449,276],[439,276],[429,260],[384,260]],
   [[484,229],[636,229],[636,257],[486,257]],
   [[103,299],[216,299],[221,312],[104,312]],
   [[349,299],[396,299],[403,310],[351,310]],
   [[565,287],[674,287],[678,306],[683,323],[565,323]],
   [[567,330],[691,330],[705,353],[565,353]],
   [[492,379],[560,379],[560,395],[492,395]],
   [[719,274],[733,267],[772,267],[787,280],[790,310],[774,331],[742,335],[723,318]]
  ],
  paths:[
   ['Kuzey bahçesi',[34,289],[550,289]],
   ['Kuzey geçidi',[466,220],[466,317]]
  ]
 },
 terrace:{
  // Light paving only. Leave the three dark vehicle lanes open.
  paving:[
   [[450,203],[469,203],[469,592],[450,592]],
   [[469,234],[715,234],[715,249],[469,249]],
   [[469,358],[724,358],[740,352],[738,366],[721,374],[469,374]],
   [[469,435],[733,435],[747,451],[747,488],[735,500],[469,500]],
   [[401,592],[750,592],[750,619],[401,619]],
  ],
  beds:[
   [[426,142],[449,150],[458,171],[481,188],[464,196],[446,192],[440,201],[421,201]],
   [[484,192],[662,191],[692,202],[685,216],[663,217],[660,234],[470,233],[472,211]],
   [[424,231],[447,228],[446,311],[439,347],[421,338],[416,308]],
   [[468,248],[525,248],[525,265],[496,266],[496,324],[714,325],[717,344],[702,357],[469,357]],
   [[538,248],[705,247],[705,281],[656,281],[648,276],[538,279]],
   [[471,393],[702,393],[707,408],[695,417],[476,417]],
   [[465,454],[479,444],[521,447],[534,459],[526,479],[491,488],[465,481]],
   [[579,454],[594,447],[614,451],[619,495],[579,495]],
   [[663,455],[676,445],[702,449],[712,465],[701,482],[670,482]],
   [[428,476],[443,468],[442,572],[428,574]],
   [[467,508],[480,501],[498,512],[499,545],[704,546],[704,599],[465,598],[453,576],[468,546]],
   [[424,634],[459,621],[491,631],[517,619],[549,625],[565,616],[594,624],[612,618],[642,627],[664,617],[686,627],[706,624],[746,611],[756,648],[423,649]]
  ],
  paths:[
   ['Teras bahçesi',[457,540],[457,219]],
   ['Teras ara yolu',[678,366],[455,366]],
   ['Teras güney yolu',[680,608],[422,608]]
  ]
 }
}
// The OSM secondary road (map.roads[497]) runs west of the drawn
// carriageway. Stop before its mapped centreline and display buffer.
// These polygons cross the trimming line at most twice.
function trim(p){
 const out=[]
 for(const [i,[x,y]] of p.entries()){
  const [u,v]=p[(i+1)%p.length]
  if(x<=690)out.push([x,y])
  if((x-690)*(u-690)<0)out.push([690,y+(v-y)*(690-x)/(u-x)])
 }
 return out
}
for(const key of ['beds','paving'])gardens.terrace[key]=gardens.terrace[key].map(trim)

export const pavingHeight=.62
export function buildGardens(transform,{fill,prism}){
 for(const [frame,{beds,paving}] of Object.entries(gardens)){
  const world=p=>gardenPoint(p,frame,transform)
  // Small offsets separate plan layers from the earlier raster mask.
  for(const polygon of paving)fill(polygon.map(world),pavingHeight,47)
  for(const polygon of beds)prism(polygon.map(world),.33,pavingHeight+.21,46,undefined,45)
 }
}
