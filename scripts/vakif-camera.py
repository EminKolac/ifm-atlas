"""Fit the April 2026 portrait to seven visible roof tips only."""
import json
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares

a,b,c,d=json.loads(Path('public/plan.json').read_text())['transform']
def roof(x,z,h,p,center):
    q=(np.array(p)-center)@np.array([[a,b],[-b,a]])/4
    return np.column_stack([q[:,0]+x,np.full(len(q),h),q[:,1]+z])

# Plan landmarks from model/banks/vakif.js. The A mesh currently uses a
# simplified top. These are independent of its generated mesh vertices.
u,v=865+628/4,575+255/4
P=np.vstack([
    roof(159.05,121,221.3,[[517,481],[469,527],[405,527],[357,481],[357,415]],[437,447]),
    roof(a*u-b*v+c,b*u+a*v+d,151.6,[[596,335],[661,335]],[628,255])
])
marks=np.array([[555,178],[506,92],[361,53],[217,92],[172,178],[578,745],[702,758]])
def residual(params):
    x,y,z,az,t,f,s=params
    p=P-[x,y,z]
    right=np.array([np.cos(az),0,-np.sin(az)])
    view=np.array([-np.sin(az)*np.cos(t),np.sin(t),-np.cos(az)*np.cos(t)])
    xy=np.column_stack([p@right,-p@np.cross(right,view)])*f/(p@view[:,None])+[360,720+s]
    return (xy-marks).ravel()

fit=least_squares(residual,[36,3,423,-.392,.27,2450,0],
    bounds=([-500,1,175,-1.1,0,600,-550],[157,20,1000,.1,.8,8000,550]))
assert fit.success
errors=np.linalg.norm(fit.fun.reshape(-1,2),axis=1)
print('Roof reprojection errors (px)',errors.round(1))
cam=dict(camera=fit.x.tolist(),size=[720,1440],xyz=P.tolist(),marks=marks.tolist(),errors=errors.round(2).tolist())
Path('public/vakif26.json').write_text(json.dumps(dict(vakif26=cam))+'\n')
