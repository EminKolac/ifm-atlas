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
m=json.loads((root/'map.json').read_text())
ndvi=np.fromfile(root/'cover.bin',dtype='uint8').reshape(401,401)
objects=[Polygon(p).buffer(0) for _,_,p,_ in m['blocks']]
objects.extend(Polygon(p).buffer(0) for _,p in json.loads((root/'context.json').read_text()))
objects.extend(LineString(p).buffer(d/2) for w,_,p,d in m['roads'])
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
 pts.tofile(root/'crowns.bin')
 print('canopy samples',len(pts),'range (dm)',pts[:,1].min(),pts[:,1].max(),'central',sum(np.hypot(pts[:,0],pts[:,2])<3000))
