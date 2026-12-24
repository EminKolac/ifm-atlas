"""Register architectural site plan control points and extract vegetation classes.
Pass the 1920 x 1014 site plan image named in the README. No image is distributed.
"""
from PIL import Image
from scipy.ndimage import maximum_filter,binary_closing,binary_opening,label,find_objects
import numpy as np,json,sys
# x,y plan pixel; x,z local metre. OSM roof and podium landmarks
pairs=np.array([[818,591,-36,12],[810,523,-24,-74],[950,492,142,-106],[882,664,51,104],[1001,556,197,-29],[974,686,159,121],[1019,641,215,71],[1139,797,354,258],[663,320,-204,-317],[736,320,-121,-323],[750,481,-92,-137],[816,421,-24,-201],[866,471,38,-138]],float)

p=pairs[:,0]+1j*pairs[:,1]
t=pairs[:,2]+1j*pairs[:,3]
a,b=np.polyfit(p,t,1)
print('transform',a,b,'errors',np.round(abs(p*a+b-t),1))
def local(u,v):
 pt=(u+1j*v)*a+b
 return [round(pt.real,1),round(pt.imag,1)]
for u,v in [(974,686),(1019,641),(882,664),(1001,556),(816,421),(866,471),(750,481),(750,481)]:print(u,v,local(u,v))
from shapely import contains_xy,Polygon
outline=[[521,365],[536,345],[648,236],[747,236],[891,371],[982,457],[1089,578],[1182,703],[1262,748],[1240,795],[1094,827],[1024,816],[908,742],[781,619],[698,526],[591,430]]
img=np.array(Image.open(sys.argv[1]).convert('RGB'),dtype='f')
assert img.shape[:2]==(1014,1920)
r,g,blue=img.transpose(2,0,1)
v,u=np.indices(g.shape)
inside=contains_xy(Polygon(outline),u,v)
mask=(g>blue*1.16)&(g>r*.91)&(g>34)&(g<213)&(r-blue>4)&inside
mask=binary_opening(binary_closing(mask,iterations=1))
H,W=mask.shape
# Avoid representing any one pixel as a surveyed tree. Aggregate cover on a ~2.4 m grid.
cells=mask.reshape(H//2,2,W//2,2).sum((1,3))>=2
beds=[]
for row in np.flatnonzero(cells.any(1)):
 edges=np.flatnonzero(np.diff(np.r_[False,cells[row],False]))*2
 for left,right in edges.reshape(-1,2):beds.append([int(left),int(row)*2,int(right)])
print('landscape cells',cells.sum(),'area',round(cells.sum()*4*abs(a)**2))
out=dict(transform=[a.real,a.imag,b.real,b.imag],outline=outline,beds=beds)
json.dump(out,open('public/plan.json','w'),separators=(',',':'))
