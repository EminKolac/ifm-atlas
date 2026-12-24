"""Check resolved highlights in the Halkbank A and B vents at native size."""
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.signal import find_peaks

photo = np.asarray(Image.open("public/photos/east.jpg").convert("L"))
assert photo.shape == (1280, 960)
source = Path("model/banks/halk-b.js").read_text()
xs = np.arange(466, 552)
for row in (685, 783):
    # Sample the inner ten pixels of each sloping band, away from the rails.
    values = []
    for x in xs:
        first = row + 4 - round((x - 466) * .09)
        values.append(photo[first:first+10, x].mean())
    match = re.search(rf"\[{row},\d+,\[([0-9,]+)\]", source)
    recorded = [int(x) for x in match[1].split(",")]
    for contrast in (10, 20):
        peaks, _ = find_peaks(values, prominence=contrast, distance=3)
        assert list(xs[peaks]) == recorded, (row, contrast, xs[peaks])
    print(row, len(recorded), recorded)

# Tower A, south view. Stop at the foreground flag on the last band.
photo = np.asarray(Image.open("public/photos/south.jpg").convert("L"))
assert photo.shape == (1280, 960)
source = Path("model/banks/halk.js").read_text()
for i, (row, far, end) in enumerate([(422, 470, 436), (543, 581, 441),
                                      (675, 699, 445), (817, 828, 401)]):
    xs = np.arange(335, end)
    values = []
    for x in xs:
        first = row + 6 + round((x-334) * (far-row) / (102+4*i))
        values.append(photo[first:first+13, x].mean())
    match = re.search(rf"\[{row},\d+,\d+,\[([0-9,]+)\]", source)
    recorded = [int(x) for x in match[1].split(",")]
    stable = set(xs)
    for contrast in (14, 27):
        peaks, _ = find_peaks(values, prominence=contrast, distance=3)
        stable.intersection_update(xs[peaks])
    assert sorted(stable) == recorded, (row, sorted(stable))
    print(row, len(recorded), recorded)
