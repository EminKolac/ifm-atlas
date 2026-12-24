"""Rasterise authored plan paths as a compact class grid. Units are plan pixels."""
import json, numpy as np
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
from rasterio.features import rasterize
from affine import Affine
from pathlib import Path
site=json.loads(Path('model/site.json').read_text())
plan=json.loads(Path('public/plan.json').read_text())
W,H=site['size']
shapes=[]
def draw(obj,n):
 if not obj.is_valid:obj=obj.buffer(0)
 shapes.append((obj,n))
draw(Polygon(site['outline']),1)
for region in site['meadows']:draw(Polygon(region),2)
for u,v,x in plan['beds']:draw(Polygon([(u,v),(x,v),(x,v+2),(u,v+2)]),2)
for w,path in site['footpaths']:draw(LineString(path).buffer(w/2),3)
roads=unary_union([LineString(path).buffer(w/2) for w,path in site['carriageways']])
draw(roads,4)
draw(roads.difference(roads.buffer(-.6)),5)
for area in site['islands']:draw(Polygon(area),2)
# Half-pixel sampling keeps narrow paths legible.
grid=rasterize(shapes,out_shape=(H*2,W*2),transform=Affine.scale(.5),dtype='uint8')
edges=np.flatnonzero(np.r_[True,grid.ravel()[1:]!=grid.ravel()[:-1],True])
lengths=np.diff(edges)
assert max(lengths)<65536
records=np.empty((len(lengths),3),dtype='uint8')
records[:,0]=grid.ravel()[edges[:-1]]
records[:,1]=lengths%256
records[:,2]=lengths//256
records.tofile('public/site.bin')
print('paths',sum(len(p) for w,p in site['carriageways']+site['footpaths']),'classes',np.bincount(grid.ravel()),'bytes',records.size)
