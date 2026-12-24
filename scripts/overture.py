"""Compare the pinned Overture release against the current Atlas export.
Run npm run model first. Requires DuckDB with httpfs. Never infer metres
from floor counts or combine independent sources by nearest centroid.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import subprocess

RELEASE = "2026-12-16.0"
# All intersecting items in the two STAC collections, checked 2026-12-24.
ITEMS = {"building": "00220", "building_part": "00000"}
BOUNDS = (29.102, 40.996, 29.115, 41.006)


def query(db, kind, item):
    url = f"https://stac.overturemaps.org/{RELEASE}/buildings/{kind}/{item}/{item}.json"
    meta = json.loads(subprocess.check_output(["curl", "-fsSL", "--max-time", "30", url]))
    west, south, east, north = BOUNDS
    return db.execute("""
        SELECT id, bbox, height, num_floors, sources FROM read_parquet(?)
        WHERE bbox.xmin < ? AND bbox.ymin < ? AND bbox.xmax > ? AND bbox.ymax > ?
    """, [meta["assets"]["aws"]["href"], east, north, west, south]).fetchall()


def osm_id(row):
    for source in row[4]:
        if source["dataset"] == "OpenStreetMap" and source["property"] in ("", None):
            key = re.fullmatch(r"w(\d+)@\d+", source["record_id"] or "")
            if key:
                return int(key[1])


def report(data):
    buildings = data["building"]
    blocks = {i: (h or None, int(n) if str(n).isdigit() else None)
              for i, h, _, n in json.loads(Path("public/map.json").read_text())["blocks"]}
    towers = [t for file in ("towers", "offices")
              for t in json.loads(Path(f"public/{file}.json").read_text())]
    lookup = {}
    for row in buildings:
        key = osm_id(row)
        if key is not None:
            if key in lookup:
                raise ValueError(f"Multiple footprints for way {key}")
            lookup[key] = row
    print("Bounds", BOUNDS, "Release", RELEASE)
    print("Records", {k: len(rows) for k, rows in data.items()})
    print("First source", Counter(row[4][0]["dataset"] for row in buildings))
    print("Matching way IDs", len(lookup.keys() & blocks.keys()))
    for j, name in enumerate(("height", "num_floors")):
        known = [r for r in buildings if r[2+j] is not None]
        equal = [r for r in known if osm_id(r) in blocks and blocks[osm_id(r)][j] == r[2+j]]
        print(name, len(known), "already present", len(equal))
        for r in known:
            if r not in equal:
                print("Review", r[0], osm_id(r), name, r[2+j])
    for t in towers:
        r = lookup.get(t.get("osm"))
        print(t["short"], t.get("osm", "plan"), list(r[2:4]) if r else "no direct way match")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, help="Optional local folder for raw query results")
    args = parser.parse_args()
    db = None
    rows = {}
    for kind, item in ITEMS.items():
        file = args.cache / f"{RELEASE}-{kind}-{item}.json" if args.cache else None
        if file and file.exists():
            rows[kind] = json.loads(file.read_text())
            continue
        if db is None:
            import duckdb
            db = duckdb.connect(config={"extension_directory": str(args.cache.resolve() / "ext")} if args.cache else {})
            db.execute("INSTALL httpfs; LOAD httpfs; SET threads=3; SET memory_limit='600MB'")
        rows[kind] = query(db, kind, item)
        if file:
            file.parent.mkdir(exist_ok=True, parents=True)
            file.write_text(json.dumps(rows[kind], default=str))
    report(rows)
