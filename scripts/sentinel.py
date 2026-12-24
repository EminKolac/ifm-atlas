import rasterio as r,numpy as np
from rasterio.warp import transform
x,y=transform('EPSG:4326','EPSG:32635',[29.109],[41.001])
for b in ['B02','B03','B04','B08']:
 url='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/35/T/PF/2025/7/S2A_35TPF_20250722_0_L2A/'+b+'.tif'
 with r.open(url) as f:
  i,j=f.index(x[0],y[0]);w=r.windows.Window(j-230,i-230,460,460)
  with r.open(b+'.tif','w',driver='GTiff',width=460,height=460,count=1,dtype='uint16',transform=f.window_transform(w),crs=f.crs) as o:o.write(f.read(1,window=w),1)
