"""Run from project root with the downloaded raster/MS directory as argument."""
import json,sys,gzip
from pathlib import Path
import numpy as np
import rasterio as rio
from pyproj import Transformer
from scipy.ndimage import map_coordinates, maximum_filter,gaussian_filter,median_filter
from shapely import Polygon,Point,STRtree
from shapely.geometry import LineString
base=Path(sys.argv[1])
m=json.load(open('public/map.json'))
def sample(file,x,z):
 with rio.open(base/(file+'.tif')) as src:
  a,b=Transformer.from_crs(4326,src.crs,always_xy=True).transform(29.109+x/84135,41.001-z/111060)
  c,r=(~src.transform)*(a,b)
  return map_coordinates(src.read(1).astype('f'),[r-.5,c-.5],order=1,mode='nearest')
x,z=np.meshgrid(*[np.arange(-2000,2001,25)]*2)
dem=np.where(z<96,sample('41',x,z),sample('40',x,z))
dem=gaussian_filter(median_filter(dem,3),.85)
print('DEM min/centre/max',dem.min(),dem[80,80],dem.max())
np.round(dem*10).astype('<i2').tofile('public/dem.bin')
x,z=np.meshgrid(*[np.arange(-2000,2001,10)]*2)
red,nir=[sample(b,x,z)-1000 for b in ('B04','B08')]
# Store linear surface reflectance as 8-bit RGBA with a fixed 0–0.4 display range.
channels=[red,sample('B03',x,z)-1000,sample('B02',x,z)-1000]
rgb=np.clip(np.stack(channels,axis=-1)/4000,0,1)
np.round(np.dstack((rgb,np.ones_like(red)))*255).astype('uint8').tofile('public/reflectance.bin')
ndvi=np.clip((nir-red)/np.maximum(1,nir+red),0,1)
np.round(ndvi*255).astype('uint8').tofile('public/cover.bin')
# Reject canopy peaks on buildings, roads and spectrally non-vegetated cells.
blocks=[Polygon(b[2]).buffer(0) for b in m['blocks']]
occupied=STRtree(blocks+[LineString(p).buffer(w/2) for _,_,p,w in m['roads']])
with rio.open(base/'chm.tif') as src:
 a=src.read(1)
 rr,cc=np.where((a==maximum_filter(a,size=9))&(a>=3))
 lon,lat=Transformer.from_crs(src.crs,4326,always_xy=True).transform(*src.xy(rr,cc))
 peaks={}
 for u,v,h in zip((np.array(lon)-29.109)*84135,(41.001-np.array(lat))*111060,a[rr,cc]):
  if max(abs(u),abs(v))>1070 or ndvi[round(v/10)+200,round(u/10)+200]<.27:continue
  key=(round(u/6),round(v/6))
  if h<=peaks.get(key,[0,0,0])[2] or len(occupied.query(Point(u,v),predicate='intersects')):continue
  peaks[key]=[round(u,1),round(v,1),int(h)]
print('canopy',len(peaks),'centre',sum(np.hypot(x,z)<300 for x,z,h in peaks.values()))
json.dump(list(peaks.values()),open('public/canopy.json','w'),separators=(',',':'))
# Only fill gaps in the OSM extract.
ms=[]
with gzip.open(base/'ms.gz') as f:
 for row in f:
  if b'29.1' not in row and b'29.0' not in row:continue
  obj=json.loads(row)
  p=obj['geometry']['coordinates'][0]
  if abs(p[0][0]-29.109)>.023 or abs(p[0][1]-41.001)>.0175:continue
  pts=[[round((a-29.109)*84135),round((41.001-b)*111060)] for a,b in p[:-1]]
  if len(pts)<3:continue
  poly=Polygon(pts)
  if not poly.is_valid or poly.area<24 or obj['properties']['confidence']<.8 or poly.distance(Point(0,0))<430:continue
  if len(occupied.query(poly,predicate='intersects')):continue
  ms.append([round(max(0,obj['properties']['height'])),pts])
print('MS',len(ms),'heights',sum(h>0 for h,p in ms))
json.dump(ms,open('public/context.json','w'),separators=(',',':'))
print('OSM heights',sum(h>0 for _,h,*_ in m['blocks']))
