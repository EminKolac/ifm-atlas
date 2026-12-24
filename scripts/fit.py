"""Camera fit to manually picked tower tips in Commons images. x east, z south."""
import numpy as np
from scipy.optimize import least_squares
import json
P=np.array([[142,354,-106],[-36,219,12],[-24,193,-74],[51,208,104],[197,156,-29],[159,221,121],[215,152,71]],float)
def project(params,p):
 x,y,z,az,tilt,f,shift=params
 v=p-[x,y,z]
 right=np.array([np.cos(az),0,-np.sin(az)])
 look=np.array([-np.sin(az)*np.cos(tilt),np.sin(tilt),-np.cos(az)*np.cos(tilt)])
 up=np.cross(right,look)
 return np.column_stack([v@right,-v@up])*f/np.maximum(1,v@look[:,None])+[0,shift]
def fit(name,sz,guess,points):
 p=np.array([P[i] if type(i)==int else i for i in points])
 xy=np.array(list(points.values()))
 def residual(params):return (project(params,p)+np.array(sz)/2-xy).flatten()
 q=least_squares(residual,guess+[0],bounds=([-2000,60 if name=="west" else 6,-2000,-4,-1,350,-450],[2000,150 if name=="west" else 20,2000,4,1,3000,450]),loss='soft_l1',f_scale=15)
 print(name,q.x.round(3),np.round(np.linalg.norm(residual(q.x).reshape(-1,2),axis=1),1))
 return dict(size=sz,camera=list(q.x),marks=xy.tolist(),xyz=p.tolist())
cams={}
cams['south']=fit('south',[960,1280],[0,8,400,-.22,.32,960],{1:[130,430],3:[307,303],0:[498,346],5:[679,289],6:[852,581],(51,0,104):[325,968],(159,25,121):[683,851]})
cams['west']=fit('west',[960,719],[-580,100,-180,-1.85,.04,850],{0:[490,80],1:[670,150],2:[573,172],3:[730,187],(-36,0,12):[662,408],(-24,0,-74):[575,393]})
cams['north']=fit('north',[960,960],[360,12,-360,2.4,.35,900],{0:[454,103],(228,156,-29):[203,424],1:[331,495],(142,0,-106):[444,884],(197,0,-29):[153,875]})
cams['ziraat']=fit('ziraat',[960,1280],[-240,7,50,-1.2,.35,960],{0:[68,99],1:[607,275],2:[315,320],3:[790,445],(-36,0,12):[666,1080],(-24,37,-74):[356,884]})
cams['vakif']=fit('vakif',[960,1280],[112,8,365,-.17,.3,1100],{0:[150,164],(146,221,150):[471,82],(187,221,133):[620,152],(129,221,107):[324,162],(203,152,98):[728,627],(240,152,81):[815,665],(146,22,153):[499,1117],(202,22,99):[780,1150]})
json.dump(cams,open('public/cameras.json','w'))
