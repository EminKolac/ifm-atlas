"""Reproject visible cross-sections. Only the first marked scanline per
tower and view enters the objective. Other scanlines audit the fit."""
import json,sys
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
faces=[np.array(v).reshape(-1,3,3) for v in json.load(open(sys.argv[1]))]
cams=json.load(open(sys.argv[2]))
data=json.load(open('model/outlines.json'))
def project(cam,p):
 x,y,z,az,t,f,s=cam
 d=p-[x,y,z]
 a=d[...,0]*np.sin(az)+d[...,2]*np.cos(az)
 b=d[...,0]*np.cos(az)-d[...,2]*np.sin(az)
 scale=f/(d[...,1]*np.sin(t)-a*np.cos(t))
 return 480+b*scale,H/2+s-(d[...,1]*np.cos(t)+a*np.sin(t))*scale
def sample(X,Y,row):
 # Line intersects each projected triangle edge by linear interpolation.
 active=(Y.min(1)<=row)&(Y.max(1)>=row)
 if not np.any(active):return -960,1920
 A,B=X[active],Y[active]
 C,D=A[:,[1,2,0]],B[:,[1,2,0]]
 valid=(B>row)!=(D>row)
 u=A[valid]+(row-B[valid])*(C[valid]-A[valid])/(D[valid]-B[valid])
 return u.min(),u.max()
def edges(cam,rows):
 out=[]
 for id,group in rows.items():
  X,Y=project(cam,faces[id])
  for row,left,right in group:
   x1,x2=sample(X,Y,row)
   if left!=None:out.append(x1-left)
   if right!=None:out.append(x2-right)
 return np.array(out)
for name,c in cams.items():
 H=c['size'][1]
 base=np.array(c['camera'])
 xyz=np.array(c['xyz'])
 train,test={},{}
 for id,*row in data[name]:
  group=train if id not in train else test
  group.setdefault(id,[]).append(row)
 def anchors(cam):return (np.stack(project(cam,xyz),1)-c['marks']).ravel()
 def pack(v):
  cam=base.copy()
  cam[sel]=v
  return cam
 def residual(v):
  cam=pack(v)
  delta=anchors(cam).reshape(-1,2)
  radius=np.linalg.norm(delta,axis=1)
  initial=np.linalg.norm(anchors(base).reshape(-1,2),axis=1)
  penalty=np.maximum(0,np.array([np.median(radius)-np.median(initial),radius.max()-initial.max()]))
  robust=delta/(1+radius[:,None]**2/100)**.25
  return np.r_[robust.ravel(),edges(cam,train)*.5,((cam-base)/scale)*6,penalty*30,np.maximum(0,radius-initial-.10)*15]
 scale=np.array([50,3,50,.1,.1,150,100])
 sel=[3,4,6] if name=='west' else list(range(7))
 low=base-scale*2
 high=base+scale*2
 low[1]=1
 result=least_squares(residual,base[sel],bounds=(low[sel],high[sel]),loss='soft_l1',f_scale=10,max_nfev=60)
 new=pack(result.x)
 def score(cam):
  a,b=abs(edges(cam,test)),np.linalg.norm(anchors(cam).reshape(-1,2),axis=1)
  return np.round([np.median(a),a.max(),np.median(b),b.max()],2)
 print(name,score(base),score(new),np.round(new,2),flush=True)
 if name!='ziraat':continue  # Other views do not improve both checks materially.
 c['camera']=new.tolist()
 c['errors']=np.linalg.norm(anchors(new).reshape(-1,2),axis=1).round(2).tolist()
Path(sys.argv[3]).write_text(json.dumps(cams))
