"""Join bridge outlines to road segments in the same OSM extract used by map.py.
Run from repo root with the original JSON extract. No geocoding or network calls.
"""
import json,sys
from pathlib import Path
from shapely.geometry import Polygon,LineString

data=json.load(open(sys.argv[1]))['elements']
nodes={i['id']:[round((i['lon']-29.109)*84135,1),round((41.001-i['lat'])*111060,1)] for i in data if i['type']=='node'}
roads=json.load(open('public/map.json'))['roads']
def key(kind,p):return kind,tuple(map(tuple,p))
indices={key(k,p):i for i,(_,k,p,_) in enumerate(roads)}
# Read in the OSM outline order. Each row identifies the two long
# edges from the same end, including any intermediate mapped bends.
edges={
 944569018:([0,1],[4,3]),946823425:([1,0],[2,3,4]),
 946823426:([2,1,0],[4,5]),946823427:([1,0],[3,4]),
 1286104163:([0,9],[4,5]),1286104164:([0,1],[3,2]),
 1286104165:([0,7],[3,4]),1286104166:([0,5],[2,3]),
 1286104167:([0,4],[2,3]),1286104168:([0,4],[2,3]),1286104169:([0,7],[3,4])
}
# Roads immediately contiguous with the four deck polygons.
joins={23044224:944569018,1177897849:944569018,23043803:946823425,1312252011:946823425,
       887486506:946823427,887486510:946823427,946823428:946823426,1209468587:946823426}
approaches=[]
ground=[]
decks=[]
lines=[]
for item in data:
 if item['type']!='way':continue
 t=item.get('tags',{})
 p=[nodes[n] for n in item['nodes']]
 i=item['id']
 if t.get('man_made')=='bridge':
  assert p[0]==p[-1] and Polygon(p).is_valid
  assert t['bridge:structure']=='beam'
  decks.append(dict(id=i,layer=int(t['layer']),ring=p[:-1],edges=edges[i],name=t.get('name')))
 if key(t.get('highway'),p) in indices:
  if i in joins:
   approaches.append(dict(id=i,index=indices[key(t['highway'],p)],deck=joins[i],lanes=t.get('lanes')))
  if 'bridge' not in t:ground.append((i,LineString(p)))
 if t.get('bridge')=='yes' and t.get('highway') and key(t['highway'],p) in indices:
  lines.append(dict(id=i,index=indices[key(t['highway'],p)],layer=int(t['layer']),name=t.get('name'),lanes=int(t['lanes']) if 'lanes' in t else None))
assert len(decks)==len(edges)
for deck in decks:
 poly=Polygon(deck['ring'])
 links=[]
 for line in lines:
  path=LineString(roads[line['index']][2])
  if line['layer']==deck['layer'] and poly.buffer(.5).intersection(path).length>.95*path.length:
   links.append(line['id'])
   deck['name']=deck['name'] or line['name']
 deck['roads']=links
assert len(set(i for d in decks for i in d['roads']))==14
print(len(decks),'deck polygons',len(lines),'bridge ways')
crossings=[]
for deck in decks:
 poly=Polygon(deck['ring'])
 for way,path in ground:
  segment=poly.intersection(path)
  if segment.length>3:
   q=segment.interpolate(.5,normalized=True)
   crossings.append([deck['id'],way,round(q.x,2),round(q.y,2)])
assert len(approaches)==8
Path('model/crossings.json').write_text(json.dumps(crossings)+'\n')
Path('model/decks.json').write_text(json.dumps(dict(decks=decks,lines=lines,approaches=approaches),ensure_ascii=False,indent=1)+'\n')
