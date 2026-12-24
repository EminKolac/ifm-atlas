"""Check the three exported wings against OSM and the model's walking paths."""
import json
from pathlib import Path
from shapely.geometry import Polygon, shape
from shapely.ops import transform

def read(name):
    return json.loads((Path('dist') / name).read_text())

def local(x, y):
    return (x-29.109)*84135, (41.001-y)*111060

blocks = {i: Polygon(p).buffer(0) for i, _, p, _ in read('map.json')['blocks'] if len(p) >= 3}
walks = [transform(local, shape(f['geometry'])) for f in read('gardens.geojson')['features']
         if f['properties']['kind'] == 'walk']
wings = []
for feature in read('halk-podiums.geojson')['features']:
    info = feature['properties']
    polygon = shape(feature['geometry'])
    assert polygon.is_valid and polygon.exterior.is_ccw
    wing = transform(local, polygon)
    # Seven decimal places in the published layer require centimetre tolerance.
    assert blocks[info['ground']].buffer(.01).covers(wing)
    assert all(wing.disjoint(w.buffer(.25)) for w in walks)
    assert all(wing.disjoint(w) for w in wings)
    for key, block in blocks.items():
        # OSM 1312251978 encloses A and adjacent towers in one outline.
        # It is printed as a flat footprint, not a free-standing solid.
        if key == 1312251978 and info['tower'] == 883278828:
            assert block.buffer(.01).covers(wing)
            assert block.covers(blocks[info['ground']])
        elif key != info['ground'] and wing.intersects(block):
            assert wing.disjoint(block.buffer(-.01)), key
    gap = wing.distance(blocks[info['tower']])
    if info['tower'] == 922036232:
        assert gap > 7
    print(info['name'], 'area m²', round(wing.area, 1), 'tower gap m', round(gap, 2))
    wings.append(wing)
assert len(wings) == 3 and len(walks) == 5
