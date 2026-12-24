"""Fit the three VakıfBank views. Keep the historical cameras unchanged."""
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

# Use the antenna as an eighth landmark in the wider views. Fit roll with
# upright lines on neighbouring facades, outside the two tested towers.
Q=np.vstack((P,[142.7,353.9,-106.3]))
def wider(height,points,lines):
    def errors(params):
        x,y,z,az,t,f,s,roll=params
        p=Q-[x,y,z]
        right=np.array([np.cos(az),0,-np.sin(az)])
        view=np.array([-np.sin(az)*np.cos(t),np.sin(t),-np.cos(az)*np.cos(t)])
        up=np.cross(right,view)
        R=right*np.cos(roll)+up*np.sin(roll)
        U=up*np.cos(roll)-right*np.sin(roll)
        xy=np.column_stack([p@R,-p@U])*f/(p@view[:,None])+[480,height/2+s]
        e=(xy-points).ravel().tolist()
        for i,j,l,m in lines:
            # Projected world vertical through (i,j), sampled at row m.
            dx=f*R[1]-(i-480)*view[1]
            dy=-f*U[1]-(j-height/2-s)*view[1]
            e.append(i+(m-j)*dx/dy-l)
        return e
    fit=least_squares(errors,[36,3,423,-.392,.27,1800,0,-.05],
        bounds=([-500,1,175,-1.1,0,600,-550,-.2],[157,20,1000,.5,.8,8000,550,.2]))
    assert fit.success
    return dict(camera=fit.x.tolist(),size=[960,height],xyz=Q.tolist(),marks=points,
                errors=np.linalg.norm(fit.fun[:16].reshape(-1,2),axis=1).round(2).tolist(),
                lines=lines,lineErrors=fit.fun[16:].round(2).tolist())

views=dict(
    vakif=wider(1280,[[629,157],[579,92],[456,75],[345,119],[320,193],[686,619],[787,623],[150,164]],
                 [[20,580,12,940],[847,570,905,1020],[287,717,293,878]]),
    dogu=wider(1379,[[630,338],[596,273],[505,246],[421,277],[400,342],[638,697],[712,710],[306,408]],
                [[145,600,127,706],[767,595,779,938]]))
Path('public/vakif-views.json').write_text(json.dumps(views)+'\n')
