// The optional eighth parameter rotates the camera around its optical axis.
export function alignPhoto(cam,{size:[w,h],camera:[x,y,z,a,t,f,shift,roll=0]}){
 cam.position.set(x,y,z)
 cam.lookAt(x-Math.sin(a)*Math.cos(t),y+Math.sin(t),z-Math.cos(a)*Math.cos(t))
 cam.rotateZ(roll)
 cam.fov=2*Math.atan(h/(2*f))*180/Math.PI
 cam.setViewOffset(w,h,0,-shift,w,h)
 cam.updateProjectionMatrix()
 cam.updateMatrixWorld()
}
