import rasterio as r
from rasterio.warp import transform
with r.open('https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/120323223.tif') as f:
 print(f.bounds,f.res,f.crs)
 x,y=transform('EPSG:4326',f.crs,[29.109],[41.001])
 i,j=f.index(x[0],y[0]);w=r.windows.Window(j-2500,i-2500,5000,5000)
 print(w)
 with r.open('chm.tif','w',driver='GTiff',width=5000,height=5000,count=1,dtype='float32',transform=f.window_transform(w),crs=f.crs,compress='deflate') as o:o.write(f.read(1,window=w,boundless=True),1)
