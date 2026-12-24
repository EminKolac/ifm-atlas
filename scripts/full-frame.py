"""Photo registration only. Keep source JPGs, metric geometry and the original
square-pixel camera fits untouched. Lower corners are excluded from fitting."""
import json
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares

def read(name):
    return json.loads(Path('public/'+name+'.json').read_text())

# Coordinates of the glass wing in the SP detail crop (vakif-podium.js).
def glass(i,h):
    a,b,c,d=read('plan')['transform']
    u=(3990+(i+450-920)/np.sqrt(2))/4
    v=(2650+(450-i+180)/np.sqrt(2))/4
    return [u*a-v*b+c,h,u*b+v*a+d]

def level(row):
    x,y,z,az,t,f,s=read('cameras')['south']['camera']
    X,_,Z=glass(189,0)
    depth=(x-X)*np.sin(az)+(z-Z)*np.cos(az)
    q=(640+s-row)/f
    return y+depth*(q+np.tan(t))/(1-q*np.tan(t))

views={**read('vakif-views'),**read('vakif26')}
# Upper glass corners. Crops at 4x in photos/dogu, vakif and vakif26.
corners={'dogu':[[391,940],[524,991]],'vakif':[[444,1063],[597,1085]],'vakif26':[[297,1278],[470,1319]]}
# Left sill only in 2024. The right sill is obscured.
checks={'dogu':[[386,1004]],'vakif':[[449,1150],[600,1161]],'vakif26':[[295,1396],[472,1416]]}

# Use the rendered terrain as a lower bound at the camera position.
# All three stations are outside the campus deck blend.
dem=np.fromfile('public/dem.bin',dtype='<i2').reshape(161,161)/10-83.9
def ground(x,z):
    a,b=x/25+80,z/25+80
    i,j=int(a),int(b)
    u,v=a-i,b-j
    return (dem[j,i]*(1-u)+dem[j,i+1]*u)*(1-v)+(dem[j+1,i]*(1-u)+dem[j+1,i+1]*u)*v

def fit(name):
    old=views[name]
    w,h=old['size']
    xyz=old['xyz']+[glass(i,level(832)) for i in [189,315]]
    marks=old['marks']+corners[name]
    def residual(params):
        x,y,z,az,t,f,s,roll,ratio,offset=params
        p=np.asarray(xyz)-[x,y,z]
        right=np.array([np.cos(az),0,-np.sin(az)])
        view=np.array([-np.sin(az)*np.cos(t),np.sin(t),-np.cos(az)*np.cos(t)])
        up=np.cross(right,view)
        R=right*np.cos(roll)+up*np.sin(roll)
        U=up*np.cos(roll)-right*np.sin(roll)
        xy=np.column_stack([p@R,-p@U*ratio])*f/(p@view[:,None])+[w/2+offset,h/2+s]
        e=(xy-marks).ravel().tolist()
        for i,j,l,m in old.get('lines',[]):
            dx=f*R[1]-(i-w/2-offset)*view[1]
            dy=-f*ratio*U[1]-(j-h/2-s)*view[1]
            e.append(i+(m-j)*dx/dy-l)
        return e
    initial=(old['camera']+[0])[:8]+[1,0]
    floor=1
    for _ in range(6):
        result=least_squares(residual,initial,bounds=(
            [-500,floor,175,-1.1,0,600,-550,-.2,.6,-w/2],
            [157,20,1000,.5,.8,8000,550,.2,1.4,w/2]))
        x,y,z=result.x[:3]
        if y>=ground(x,z)+1.6:break
        floor=ground(x,z)+1.7
    assert y>=ground(x,z)+1.6
    assert result.success
    errors=np.linalg.norm(result.fun[:len(marks)*2].reshape(-1,2),axis=1)
    print(name,result.x.round(3),errors.round(1))
    return dict(photo=name,size=[w,h],camera=result.x.tolist(),xyz=xyz,marks=marks,
                errors=errors.round(2).tolist(),checks=checks[name])

if __name__=='__main__':
    Path('public/full-frame.json').write_text(json.dumps({k:fit(k) for k in views})+'\n')
