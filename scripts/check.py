"""Check the shipped grids and calculate in-sample landmark errors."""
import numpy as np,json
from pathlib import Path
p=Path('public')
dem=np.fromfile(p/'dem.bin',dtype='<i2').reshape(161,161)/10
assert dem.min()>0 and dem.max()<300
ndvi=np.fromfile(p/'cover.bin',dtype='uint8').reshape(401,401)
def read(name):return json.loads((p/(name+'.json')).read_text())
assert ndvi.max()>100 and len(read('canopy'))>4000
assert len(read('context'))==9753
assert len(read('map')['blocks'])==2413
plan=read('plan')
a,b,_,_=plan['transform']
print('Plan area',sum((right-left)*2*(a*a+b*b) for left,y,right in plan['beds']))
errors=[]
for name,row in read('cameras').items():
 x,y,z,az,t,f,shift=row['camera']
 right=np.array([np.cos(az),0,-np.sin(az)])
 look=np.array([-np.sin(az)*np.cos(t),np.sin(t),-np.cos(az)*np.cos(t)])
 v=np.array(row['xyz'])-[x,y,z]
 assert np.all(v@look>0)
 screen=np.array(row['size'])/2+np.stack([v@right,-v@np.cross(right,look)],1)*f/(v@look[:,None])+[0,shift]
 dist=np.linalg.norm(screen-row['marks'],axis=1)
 errors.extend(dist)
 print(name,len(dist),round(np.median(dist),1),round(max(dist),1))
 assert (p/'photos'/(name+'.jpg')).is_file()
print('total',len(errors),np.median(errors),max(errors))
