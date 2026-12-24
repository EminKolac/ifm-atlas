"""Build the supplementary height layer from the pinned Overture buildings tile.
Requires Shapely 2, DuckDB 1.4.5 and httpfs. Run from the project root.
"""
import argparse
import json
from pathlib import Path
from urllib.request import urlopen
from shapely import from_wkb, Polygon, STRtree, LineString
from shapely.ops import split, transform, unary_union

RELEASE = '2026-12-16.0'
ITEM = f'https://stac.overturemaps.org/{RELEASE}/buildings/building/00220/00220.json'
BOUNDS = (29.085, 40.983, 29.133, 41.019)
GOLD = 462300705
CVU = 'https://www.skyscrapercenter.com/istanbul/'

def get_rows(path):
    if path.exists():
        return json.loads(path.read_text())
    import duckdb
    with urlopen(ITEM, timeout=30) as response:
        tile = json.load(response)
    x, y, X, Y = BOUNDS
    a, b, c, d = tile['bbox']
    assert a < x < X < c and b < y < Y < d
    with duckdb.connect() as db:
        db.execute("INSTALL httpfs; LOAD httpfs; SET threads=3; SET memory_limit='600MB'")
        rows = db.execute("""
            SELECT id, hex(geometry), height, num_floors, sources, names
            FROM read_parquet(?) WHERE height IS NOT NULL AND
            bbox.xmin < ? AND bbox.ymin < ? AND bbox.xmax > ? AND bbox.ymax > ?
        """, [tile['assets']['aws']['href'], X, Y, x, y]).fetchall()
    path.write_text(json.dumps(rows, default=str))
    return rows

def local(x,y):
    return (x-29.109)*84135, (41.001-y)*111060

def parts(poly):
    if poly.is_empty:
        return
    if poly.geom_type == 'MultiPolygon':
        for p in poly.geoms:
            yield from parts(p)
    elif poly.interiors:
        # The renderer takes simple rings. Divide across the interior hole.
        y = Polygon(poly.interiors[0]).representative_point().y
        for p in split(poly, LineString([(-2100,y),(2100,y)])).geoms:
            yield from parts(p)
    else:
        assert poly.is_valid and poly.geom_type == 'Polygon'
        yield [[round(x,5),round(y,5)] for x,y in list(poly.exterior.coords)[:-1]]

def build(rows):
    blocks = {i:(h,p,n) for i,h,p,n in json.loads(Path('public/map.json').read_text())['blocks']}
    known, added = set(), {}
    for key, geom, height, levels, sources, names in rows:
        source = next(s for s in sources if not s['property'])
        assert source['dataset']=='OpenStreetMap' and source['record_id'].startswith('w')
        way, version = map(int,source['record_id'][1:].split('@'))
        assert way not in known and way not in added and height > 0
        if way in blocks:
            assert blocks[way][0] == height
            known.add(way)
            continue
        polygon = transform(local, from_wkb(bytes.fromhex(geom)))
        ring, = parts(polygon)
        assert all(abs(v)<2000 for point in ring for v in point)
        added[way] = dict(way=way,version=version,gers=key,name=names and names['primary'],
                          height=height,levels=levels,ring=ring)
    assert known == {i for i,(h,_,_) in blocks.items() if h>0}
    assert len(added)==7 and added[399341138]['height']==180
    added[399341138]['check'] = CVU+'palladium-tower/14348'
    h,outline,levels = blocks[GOLD]
    assert not h and levels=='52'
    added[GOLD] = dict(way=GOLD,name='Ağaoğlu Andromeda Gold',height=181,
                       levels=52,ring=outline,check=CVU+'andromeda-gold/13689')
    polygons = [Polygon(r['ring']) for r in added.values()]
    mask = unary_union(polygons)
    assert abs(mask.area-sum(p.area for p in polygons)) < .001
    for i,(_,ring,_) in blocks.items():
        if i!=GOLD:
            assert Polygon(ring).buffer(0).disjoint(mask), i
    context = json.loads(Path('public/context.json').read_text())
    ms = [Polygon(p) for _,p in context]
    cuts = []
    for i in sorted(STRtree(ms).query(mask,predicate='intersects')):
        pieces = list(parts(ms[i].difference(mask)))
        remaining = unary_union([Polygon(p) for p in pieces])
        assert abs(remaining.area + ms[i].intersection(mask).area - ms[i].area)<.01
        assert remaining.intersection(mask).area < .01
        cuts.append([int(i),context[i][1],pieces])
    print('Existing, new ways, added heights, clipped Microsoft outlines:',len(known),len(added)-1,len(added),len(cuts))
    return dict(release=RELEASE,source=ITEM,buildings=[added[i] for i in sorted(added)],cuts=cuts)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache',type=Path,help='local JSON cache for this release and bounds')
    result=build(get_rows(parser.parse_args().cache))
    Path('public/skyline.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
