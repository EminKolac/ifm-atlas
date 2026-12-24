"""Camera fit to manually picked tower tips in Commons images. x east, z south."""
import numpy as np
from scipy.optimize import least_squares
import json
records=json.load(open('public/towers.json'))
footprints={i:np.array(p) for i,_,p,*_ in json.load(open('public/map.json'))['blocks']}
def anchor(t):
 points=footprints[t['osm']]
 x,z=(points.max(0)+points.min(0))/2
 return x,t['h'],z
P=np.array([anchor(t) for t in records])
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
 if name=='west':
  # EXIF: 24 mm equivalent field of view based on diagonal of the 35mm frame.
  fixed=[(29.102573-29.109)*84135,118.978-83.9,(41.001-41.003549)*111060]
  def pack(v):return np.array(fixed+[v[0],v[1],24*np.hypot(*sz)/np.hypot(36,24),v[2]])
  camera=pack(least_squares(lambda v:residual(pack(v)),[-1.9,.1,0],bounds=([-3,-1,-300],[-1,1,300])).x)
 else:
  # Relative eye elevations above the local smoothed DSM. Camera height is a fit variable.
  grid=np.fromfile('public/dem.bin',dtype='<i2').reshape(161,161)/10
  from scipy.ndimage import map_coordinates
  def place(v):
   v=np.array(v)
   v[1]+=max(0.,map_coordinates(grid,[[80+v[2]/25],[80+v[0]/25]],order=1)[0]-83.9)
   return v
  def radial(v):
   errors=residual(place(v)).reshape(-1,2)
   distance=np.linalg.norm(errors,axis=1)
   core=errors/(1+distance[:,None]**2/100)**.25
   # A pure robust loss can leave an entire secondary tower misaligned.
   # Penalise deviations beyond one eighth of the frame width.
   return np.r_[core.ravel(),np.maximum(0,distance-sz[0]/8)]
  camera=place(least_squares(radial,guess+[0],bounds=([-2000,1,-2000,-4,-1,350,-450],[2000,20,2000,4,1,3000,450])).x)
 dist=np.linalg.norm(residual(camera).reshape(-1,2),axis=1)
 print(name, 'rms, peak', np.round([np.mean(dist**2)**.5,dist.max()],1))
 return dict(size=sz,camera=list(camera),marks=xy.tolist(),xyz=p.tolist(),errors=dist.round(2).tolist())
cams={}
cams['south']=fit('south',[960,1280],[0,8,400,-.22,.32,960],{1:[130,430],3:[307,303],0:[498,346],5:[679,289],6:[852,581],(51,0,104):[325,968],(159,25,121):[683,851]})
cams['west']=fit('west',[960,719],[-580,100,-180,-1.85,.04,850],{0:[490,80],1:[670,150],2:[573,172],3:[730,187],(-36,0,12):[662,408],(-24,0,-74):[575,393]})
cams['north']=fit('north',[960,960],[360,12,-360,2.4,.35,900],{0:[454,103],(228,156,-29):[203,424],1:[331,495],(142,0,-106):[444,884],(197,0,-29):[153,875]})
cams['ziraat']=fit('ziraat',[960,1280],[-240,7,50,-1.2,.35,960],{0:[68,99],1:[607,275],2:[315,320],3:[790,445],(-36,0,12):[666,1080],(-24,37,-74):[356,884]})
cams['vakif']=fit('vakif',[960,1280],[112,8,365,-.17,.3,1100],{0:[150,164],(146,221,150):[471,82],(187,221,133):[620,152],(129,221,107):[324,162],(203,152,98):[728,627],(240,152,81):[815,665],(146,22,153):[499,1117],(202,22,99):[780,1150]})
json.dump(cams,open('public/cameras.json','w'))
# Separate 6th camera so the original 32 landmarks remain comparable.
east=fit('east',[960,1280],[600,5,120,1.35,.22,1500],{0:[695,139],1:[359,532],3:[181,504],4:[549,557],5:[88,446],(142.7,0,-106.3):[712,997],(198,0,-29):[544,1018]})
json.dump({'east':east},open('public/east.json','w'))
