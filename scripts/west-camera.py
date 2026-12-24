"""KPF N768, 1100 px wide. XY from visible centre lines. No office being
reconstructed is used to fit the camera. See docs/v4.md for limitations."""
import numpy as np
from scipy.optimize import least_squares
anchors=np.array([
 [-28.72,219.2,8.14,740,39],[-28.72,0,8.14,740,562],
 [-23.55,193.5,-73.5,594,130],[-23.55,40,-73.5,594,439],
 [51.15,208,104.2,1020,65],[51.15,0,104.2,1020,558],
 [197.8,156,-28.95,878,227]])
def residual(w):
 x,y,z,a,t,f,s=w
 u,v,r=(anchors[:,:3]-[x,y,z]).T
 d=-u*np.sin(a)-r*np.cos(a)
 scale=f/(d*np.cos(t)+v*np.sin(t))
 xy=np.column_stack([550+scale*(u*np.cos(a)-r*np.sin(a)),297+s-scale*(v*np.cos(t)-d*np.sin(t))])
 return (xy-anchors[:,3:]).ravel()
result=least_squares(residual,[-340,120,360,-.8,0,1200,0],
 bounds=([-1000,0,100,-1.5,-.15,300,-220],[-50,300,1000,-.3,.15,3000,220]))
print(result.x)
print('Control errors (px)',np.linalg.norm(result.fun.reshape(-1,2),axis=1).round(1))
