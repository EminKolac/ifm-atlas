"""Register comparison photographs without feeding the fit into construction."""
import json
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares


def read(path):
    return json.loads(Path(path+'.json').read_text())


def residual(camera, sample):
    x,y,z,az,tilt,f,shift,roll = camera
    points = np.asarray(sample['xyz']) - [x,y,z]
    right = np.array([np.cos(az),0,-np.sin(az)])
    front = np.array([-np.sin(az)*np.cos(tilt),np.sin(tilt),-np.cos(az)*np.cos(tilt)])
    up = np.cross(right,front)
    horizontal = right*np.cos(roll) + up*np.sin(roll)
    vertical = up*np.cos(roll) - right*np.sin(roll)
    xy = np.column_stack([points@horizontal, -points@vertical])*f/(points@front[:,None])
    center = sample.get('size',[960,1280])[1]/2
    delta = xy+[480,center+shift]-sample['marks']
    # The tip of the antenna is more distinct than the rounded roof corners.
    delta[0] *= 3
    errors = delta.ravel().tolist()
    for i,j,l,m in sample['lines']:
        dx = f*horizontal[1] - (i-480)*front[1]
        dy = -f*vertical[1] - (j-center-shift)*front[1]
        errors.append(2*(i+(m-j)*dx/dy-l))
    return np.array(errors)


old = {**read('public/cameras'), **read('public/east')}
out = {}
for key, sample in read('model/viewer-landmarks').items():
    source = 'south' if key=='south-roof' else key
    start = old[source]['camera'][:7]+[0]
    # Keep the plaza-relative range of the earlier fits. The road and
    # station elevations cannot be inferred from the smoothed DSM alone.
    fit = least_squares(residual, start, args=(sample,), bounds=(
        [-1600,1,-1000,-4,0,500,-500,-.18], [1800,20,1300,4,.7,4500,500,.18]))
    assert fit.success and np.linalg.matrix_rank(fit.jac)==8
    print(key, 'weighted residual norm', np.linalg.norm(residual(start,sample)), np.linalg.norm(fit.fun))
    out[key] = dict(size=sample.get('size',[960,1280]), camera=fit.x.round(9).tolist())
    if source!=key:
        out[key]['photo']=source

Path('public/viewer-fit.json').write_text(json.dumps(out)+'\n')

# A local view of the east return. Keep the full campus camera unchanged.
# Fit the bottom transom as a segment: the highlight at x=484 is not a vertex.
detail = read('model/halk-detail')
controls = dict(detail, xyz=detail['xyz']+detail['rail'], marks=detail['marks']+[[0,0],[0,0]])


def facade_residual(camera):
    errors = residual(camera, controls)
    errors[:2] /= 3  # the first corner here is not the antenna
    a,b = errors[12:16].reshape(2,2)
    x,y = detail['railMark']
    crossing = a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
    return np.r_[errors[:12],errors[16:],crossing-y]


solution = least_squares(facade_residual, old['east']['camera']+[0], bounds=(
    [400,1,-400,0,-.4,500,-640,-.2], [1800,20,600,3,1,6000,640,.2]))
assert solution.success and np.linalg.matrix_rank(solution.jac)==8
view = dict(photo='east', size=old['east']['size'], camera=solution.x.round(9).tolist(), crop=detail['crop'])
Path('public/halk-detail.json').write_text(json.dumps(view)+'\n')
