"""After npm run build, check the distributed garden layer against mapped roads and footprints."""
import json
from pathlib import Path
from shapely.geometry import shape, LineString, Polygon
from shapely.ops import unary_union, transform

def local(x, y):
    return (x-29.109)*84135, (41.001-y)*111060

data = json.loads(Path('dist/map.json').read_text())
layers = {'beds': [], 'paving': [], 'walk': []}
for item in json.loads(Path('dist/gardens.geojson').read_text())['features']:
    kind = item['properties']['kind']
    geometry = shape(item['geometry'])
    assert geometry.is_valid
    if kind != 'walk':
        assert geometry.exterior.is_ccw
    layers[kind].append(transform(local, geometry))
assert list(map(len, layers.values())) == [21, 7, 5]
beds, paving, walk = [unary_union(g) for g in layers.values()]
assert abs(sum(p.area for p in layers['beds'])-beds.area) < .01
assert paving.contains(walk.buffer(.25))
assert beds.disjoint(walk.buffer(.75))
area = beds.union(paving)
for i, _, p, _ in data['blocks']:
    assert area.disjoint(Polygon(p).buffer(0)), i
for i, (width, _, p, fallback) in enumerate(data['roads']):
    assert area.distance(LineString(p)) > (width or fallback)/2, i
print('Bed area, exposed paving (m²), walks (m)', *(round(n,1) for n in
      [beds.area, paving.difference(beds).area, walk.length]))
