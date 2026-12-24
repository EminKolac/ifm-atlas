"""Compact OSM extract. X east, Z south in approximate local metres."""
import json,sys,math
data=json.load(open(sys.argv[1]))['elements']
nodes={i['id']:[round((i['lon']-29.109)*84135,1),round((41.001-i['lat'])*111060,1)] for i in data if i['type']=='node'}
out=dict(blocks=[],roads=[],green=[],trees=[])
width=dict(motorway=14,trunk=12,primary=10,secondary=9,tertiary=8,residential=6,service=4,unclassified=5,living_street=4,footway=2,pedestrian=5,path=1.5)
for i in data:
 t=i.get('tags',{})
 if i['type']=='node' and t.get('natural')=='tree':out['trees'].append(nodes[i['id']])
 if i['type']!='way' or t.get('location')=='underground' or t.get('tunnel')=='yes' or t.get('layer','').startswith('-'):continue
 p=[nodes[j] for j in i['nodes']]
 h=t.get('highway','')
 if h in width or h.endswith('_link'):
  out['roads'].append([width.get(h,6),int(t.get('bridge')=='yes'),p])
 elif p[0]==p[-1] and len(p)>3:
  if 'building' in t or 'building:part' in t:
   try:y=float(t.get('height','0').split(' ')[0]) or float(t.get('building:levels',0))*3.2
   except ValueError:y=0
   out['blocks'].append([i['id'],round(y,1),p[:-1]])
  elif t.get('leisure')=='park' or t.get('landuse') in ['forest','grass','meadow','recreation_ground'] or t.get('natural') in ['wood','scrub','grassland']:out['green'].append(p[:-1])
print({k:len(v) for k,v in out.items()})
json.dump(out,open('public/map.json','w'),separators=(',',':'))
