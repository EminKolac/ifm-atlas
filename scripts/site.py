"""Rasterise authored plan paths as a compact class grid. Units are plan pixels."""
import json, numpy as np
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union,substring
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
# Trim the two schematic motorway traces where mapped decks and
# OSM approaches replace them. Keep the rest of each plan trace.
osm=json.loads(Path('public/map.json').read_text())
bridges=json.loads(Path('model/decks.json').read_text())
a,b,c,d=plan['transform']
def pixel(x,z):
 return Point(((x-c)*a+(z-d)*b)/(a*a+b*b),((z-d)*a-(x-c)*b)/(a*a+b*b))
road_shapes=[]
for index,(w,path) in enumerate(site['carriageways']):
 line=LineString(path)
 if index in (22,23):
  deck=[944569018,946823425][index-22]
  ends=[pixel(*pt) for item in bridges['approaches'] if item['deck']==deck for pt in osm['roads'][item['index']][2]]
  stations=[line.project(q) for q in ends]
  road_shapes.extend([substring(line,0,min(stations)).buffer(w/2),substring(line,max(stations),line.length).buffer(w/2)])
 else:road_shapes.append(line.buffer(w/2))
roads=unary_union(road_shapes)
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
