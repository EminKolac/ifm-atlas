"""Fit a horizontal similarity to VakıfBank I. Keep camera poses and height fixed."""
import json
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares


def residual(params, view):
    cx, cz, scale, angle = params
    x, y, z, az, tilt, focal, shift, roll = view['camera']
    w, h = view['size']
    # First five plan points in vakif-camera.py. The short tower and
    # antenna are not part of this transform.
    points = np.array(view['xyz'][:5]) - [159.05, 221.3, 121]
    assert np.allclose(points[:, 1], 0)
    c, s = np.cos(angle), np.sin(angle)
    p = points @ np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]) * scale
    p += [cx-x, 221.3-y, cz-z]
    right = np.array([np.cos(az), 0, -np.sin(az)])
    direction = np.array([-np.sin(az)*np.cos(tilt), np.sin(tilt), -np.cos(az)*np.cos(tilt)])
    up = np.cross(right, direction)
    horizontal = right*np.cos(roll) + up*np.sin(roll)
    vertical = up*np.cos(roll) - right*np.sin(roll)
    xy = np.column_stack([p@horizontal, -p@vertical])*focal/(p@direction[:, None])
    return (xy + [w/2, h/2+shift] - view['marks'][:5]).ravel()


views = json.loads(Path('public/vakif-views.json').read_text())
def errors(params):
    return np.concatenate([residual(params, views[name]) for name in ('dogu', 'vakif')])


fit = least_squares(errors, [159.05, 121, 1, 0])
assert fit.success and fit.x[2] > 0 and np.linalg.matrix_rank(fit.jac) == 4
print('Ten corner residuals (pixels)', np.linalg.norm(fit.fun.reshape(-1, 2), axis=1))
Path('model/vakif-crown.json').write_text(json.dumps(dict(
    center=fit.x[:2].round(6).tolist(), scale=round(float(fit.x[2]), 8),
    radians=round(float(fit.x[3]), 8))) + '\n')
