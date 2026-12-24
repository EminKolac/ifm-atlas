"""Sample sky-to-roof transitions between the selected B corners (Pillow, NumPy)."""
import json
from pathlib import Path

import numpy as np
from PIL import Image

# Skip the dark roof equipment and the adjacent tower at left.
columns = {
    'dogu': (682, [612,620,630,647,655,664,683,691,700,720,724,728]),
    'vakif': (597, [640,648,655,698,706,716,726,746,755,765,775,803,809,815]),
    'vakif26': (715, [534,540,575,590,600,610,620,628,647,658,668,678,688,695,716])
}
result = {}
for key,(start,xs) in columns.items():
    with Image.open(f'public/photos/{key}.jpg') as photo:
        samples = np.asarray(photo.convert('RGB'))[start:start+120,xs].mean(axis=2)
    # First pixel below 63% of the median sky intensity in that column.
    dark = samples < .63*np.median(samples[:5], axis=0)
    assert dark.any(axis=0).all()
    result[key] = list(zip(xs, (start+dark.argmax(axis=0)).tolist()))

Path('model/vakif-edge.json').write_text(json.dumps(result)+'\n')
