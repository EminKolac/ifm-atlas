// Later entries override the original construction cameras for display only.
export const viewerCameras=['cameras','east','vakif26','vakif-views','viewer-fit']
// Optional roll about the optical axis. Only the supplementary full-frame
// registration has separate horizontal and vertical projection scales.
export function alignPhoto(cam,{size:[w,h],crop=[0,0,w,h],camera:[x,y,z,a,t,f,shift,roll=0,ratio=1,offset=0]}){
 cam.position.set(x,y,z)
 cam.lookAt(x-Math.sin(a)*Math.cos(t),y+Math.sin(t),z-Math.cos(a)*Math.cos(t))
 cam.rotateZ(roll)
 cam.fov=2*Math.atan(h/(2*f*ratio))*180/Math.PI
 const [left,top,width,height]=crop
 cam.setViewOffset(w,h,left-offset,top-shift,width,height)
 cam.aspect=w*ratio/h
 cam.updateProjectionMatrix()
 cam.updateMatrixWorld()
}
