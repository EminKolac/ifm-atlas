"""Filter actual CHM samples, without inventing trunk locations or tree species."""
import json,sys
from pathlib import Path
import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.transform import from_origin
from pyproj import Transformer
from shapely.geometry import Polygon,LineString
root=Path('public')
# Keep the original CHM unmodified. Filter for display using the exact
# same site raster and registration as the terrain fragment shader.
def on_road(pts):
 a,b,c,d=json.loads((root/'plan.json').read_text())['transform']
 records=np.fromfile(root/'site.bin',dtype=np.uint8).reshape(-1,3)
 grid=np.repeat(records[:,0],records[:,1].astype(int)+256*records[:,2].astype(int)).reshape(2028,3840)
 dx=pts[:,0]/10-c
 dz=pts[:,2]/10-d
 col=np.floor(2*(dx*a+dz*b)/(a*a+b*b)).astype(int)
 row=np.floor(2*(dz*a-dx*b)/(a*a+b*b)).astype(int)
 mask=(col>=0)&(col<3840)&(row>=0)&(row<2028)
 result=np.zeros(len(pts),dtype=bool)
 result[mask]=grid[row[mask],col[mask]]>=4
 return result

m=json.loads((root/'map.json').read_text())
ndvi=np.fromfile(root/'cover.bin',dtype='uint8').reshape(401,401)
objects=[Polygon(p).buffer(0) for _,_,p,_ in m['blocks']]
objects.extend(Polygon(p).buffer(0) for _,p in json.loads((root/'context.json').read_text()))
objects.extend(LineString(p).buffer(d/2) for w,_,p,d in m['roads'])
transport=json.loads(Path('model/decks.json').read_text())
polygons={item['id']:Polygon(item['ring']) for item in transport['decks']}
objects.extend(polygons.values())
for item in transport['approaches']:
 deck=polygons[item['deck']]
 width=deck.area/(deck.length/2)
 objects.append(LineString(m['roads'][item['index']][2]).buffer(width/2))
mask=rasterize(((obj,1) for obj in objects if not obj.is_empty),out_shape=(4000,4000),transform=from_origin(-2000,2000,1,1),all_touched=True,dtype='uint8')
with rasterio.open(sys.argv[1]) as src:
 a=src.read(1)
 rr,cc=np.where((a>=3)&np.isfinite(a)&(a<100))
 X,Y=src.transform*(cc+.5,rr+.5)
 lon,lat=Transformer.from_crs(src.crs,4326,always_xy=True).transform(X,Y)
 x=np.rint((lon-29.109)*841350).astype(int)
 z=np.rint((41.001-lat)*1110600).astype(int)
 inside=(abs(x)<10700)&(abs(z)<10700)
 x,z,h=x[inside],z[inside],a[rr[inside],cc[inside]]
 keep=(ndvi[200+np.rint(z/100).astype(int),200+np.rint(x/100).astype(int)]>=69)&(mask[(20000-z)//10,(20000+x)//10]==0)
 pts=np.column_stack((x[keep],np.rint(h[keep]*10),z[keep])).astype('<i2')
 road=on_road(pts)
 print('plan roadway mask',int(road.sum()))
 pts=pts[~road]
 pts.tofile(root/'crowns.bin')
 print('canopy samples',len(pts),'range (dm)',pts[:,1].min(),pts[:,1].max(),'central',sum(np.hypot(pts[:,0],pts[:,2])<3000))
