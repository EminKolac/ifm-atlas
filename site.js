import * as T from 'three'
export async function siteTexture(map,uni){
 const response=await fetch('./site.bin')
 if(!response.ok)throw Error('Yerleşim planı')
 const data=new Uint8Array(await response.arrayBuffer())
 const out=new Uint8Array(3840*2028)
 let cursor=0
 for(let i=0;i<data.length;i+=3){
  const end=cursor+data[i+1]+data[i+2]*256
  out.fill(data[i],cursor,end)
  cursor=end
 }
 if(cursor!==out.length)throw Error('Yerleşim planı boyutu hatalı')
 const tex=new T.DataTexture(out,3840,2028,T.RedFormat)
 tex.minFilter=tex.magFilter=T.NearestFilter;tex.needsUpdate=true
 uni.site={value:tex}
 uni.registration={value:new T.Vector4(...map.plan.transform)}
}
