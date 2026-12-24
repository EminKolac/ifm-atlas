"""Validate model footprints in the two GIS exports after npm run build."""
import json
from pathlib import Path
import xml.etree.ElementTree as ET
from shapely.geometry import shape, Point
folder = Path('dist')
features = json.loads((folder/'ifm.geojson').read_text())['features']
root = ET.parse(folder/'ifm.kml')
ns = {'k': 'http://www.opengis.net/kml/2.2'}
points, polygons = [f.findall('k:Placemark', ns) for f in root.findall('.//k:Folder', ns)]
assert len(features) == len(points) == len(polygons) == 16
for feature, point, polygon in zip(features, points, polygons):
    info = feature['properties']
    assert info['name'] == point.findtext('k:name', namespaces=ns) == polygon.findtext('k:name', namespaces=ns)
    g = shape(feature['geometry'])
    assert g.is_valid and g.exterior.is_ccw and g.contains(Point(info['center'])), info['name']
    for obj, expected in [(point, [info['center']]), (polygon, feature['geometry']['coordinates'][0])]:
        values = obj.findtext('.//k:coordinates', namespaces=ns).split()
        assert [list(map(float, v.split(','))) for v in values] == expected
        assert all(29.102 < x < 29.115 and 40.996 < y < 41.006 for x, y in expected)
print(len(features), 'valid KML and GeoJSON footprints with interior points')
