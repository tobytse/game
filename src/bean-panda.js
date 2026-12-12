import * as T from 'three'

const headCenter = new T.Vector3(0,.59,.81)
const headRadii = new T.Vector3(1.27,.575,.73)

function headSurface(x,y) {
  const radius = 1-(x/headRadii.x)**2-((y-headCenter.y)/headRadii.y)**2
  return headCenter.z+headRadii.z*Math.sqrt(Math.max(0,radius))
}

export function createBeanPanda() {
  const panda = new T.Group()
  const body = new T.Group()
  const head = new T.Group()
  panda.add(body,head)

  const satin = color => new T.MeshStandardMaterial({color,roughness:.62})
  const cream = satin(0xf4f4f3)
  const charcoal = satin(0x151518)
  const eyePatch = satin(0x121216)
  const pupilMaterial = new T.MeshPhysicalMaterial({color:0x07070a,roughness:.32,clearcoat:.25})
  const rimMaterial = new T.MeshStandardMaterial({color:0xf5f5f5,roughness:.48})
  const sphere = new T.SphereGeometry(1,48,32)
  const oval = (parent,material,x,y,z,sx,sy,sz,geometry=sphere) => {
    const part = new T.Mesh(geometry,material)
    part.position.set(x,y,z)
    part.scale.set(sx,sy,sz)
    part.castShadow = true
    part.receiveShadow = true
    parent.add(part)
    return part
  }

  const torsoMaterial = satin(0xffffff)
  // Paint the shoulder band per fragment so it follows the rounded surface.
  torsoMaterial.onBeforeCompile = shader => {
    shader.uniforms.whiteFur = {value:new T.Color(0xf3f3f3)}
    shader.uniforms.blackFur = {value:new T.Color(0x17171a)}
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 furPosition;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nfurPosition = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec3 furPosition;\nuniform vec3 whiteFur;\nuniform vec3 blackFur;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        float shoulder = furPosition.z - .15 * furPosition.y + .20 * furPosition.x * furPosition.x;
        diffuseColor.rgb *= mix(whiteFur, blackFur, smoothstep(.427,.456,shoulder));`)
  }
  const torsoHeight = .685
  const torsoRadiusY = .72
  const restHeight = .014
  const floorY = (restHeight-torsoHeight)/torsoRadiusY
  const torsoShape = new T.SphereGeometry(1,72,48)
  const torsoPoints = torsoShape.getAttribute('position')
  for (let index=0; index<torsoPoints.count; index++) {
    const x = torsoPoints.getX(index)
    const y = torsoPoints.getY(index)
    const z = torsoPoints.getZ(index)
    // The filling pulls the rear downward and spreads around its floor contact.
    const rump = T.MathUtils.smoothstep(-z,-.20,.94)
    const belly = T.MathUtils.smoothstep(-y,.05,.90)
    const spread = rump*belly
    const sag = y-.12*Math.max(0,y)*z+.09*Math.max(0,-y)**4-rump*(.19+.30*belly)-.045*belly
    const clearance = sag-floorY
    const grounded = floorY+.5*(clearance+Math.hypot(clearance,.032))
    torsoPoints.setXYZ(index,x*(1-.13*z)*(1+.23*spread),grounded,z-.09*spread)
  }
  torsoShape.computeVertexNormals()
  oval(body,torsoMaterial,0,torsoHeight,-.65,1.02,torsoRadiusY,1.23,torsoShape)

  const pawShape = sphere.clone()
  const pawPoints = pawShape.getAttribute('position')
  for (let index=0; index<pawPoints.count; index++) {
    const z = pawPoints.getZ(index)
    pawPoints.setX(index,pawPoints.getX(index)*(1-z*.34))
    pawPoints.setY(index,pawPoints.getY(index)*(1-z*.23))
  }
  pawShape.computeVertexNormals()
  const pawForward = new T.Vector3(0,0,1)

  for (const side of [-1,1]) {
    const hindFoot = oval(body,charcoal,side*.90,.205,-1.275,.25,.168,.345,pawShape)
    hindFoot.quaternion.setFromUnitVectors(pawForward,new T.Vector3(side*.48,-.37,-.67).normalize())
    const forepaw = oval(body,charcoal,side*.88,.245,.25,.273,.175,.408,pawShape)
    forepaw.quaternion.setFromUnitVectors(pawForward,new T.Vector3(side*.41,-.44,.62).normalize())
    const ear = oval(head,charcoal,side*.995,.944,.53,.226,.211,.149)
    ear.rotation.set(-.12,side*-.15,side*-.48)
  }
  oval(body,charcoal,0,.924,-1.767,.154,.135,.19).rotation.x = .41
  const faceShape = new T.SphereGeometry(1,80,48)
  const facePoints = faceShape.getAttribute('position')
  for (let index=0; index<facePoints.count; index++) {
    const x = facePoints.getX(index)
    const y = facePoints.getY(index)
    const z = facePoints.getZ(index)
    // Broaden the lower cheeks and roll the center of the chin inward.
    const lowerFace = Math.max(0,-y)
    const chin = Math.max(0,(lowerFace-.35)/.65)*(.73+.27*Math.max(0,z))*Math.exp(-7.4*x*x)
    facePoints.setXYZ(index,x*(1+.15*lowerFace),y+.61*chin,z)
  }
  faceShape.computeVertexNormals()
  faceShape.computeBoundingBox()
  oval(head,cream,...headCenter,...headRadii,faceShape)
  head.position.y = restHeight-headCenter.y-faceShape.boundingBox.min.y*headRadii.y

  for (const side of [-1,1]) {
    const centerX = side*.627
    const centerY = .55
    const eye = new T.Group()
    eye.position.set(centerX,centerY,headSurface(centerX,centerY)-.015)
    eye.rotation.set(.06,side*.30,side*-.12)
    head.add(eye)
    oval(eye,eyePatch,0,0,-.025,.269,.239,.085)
    oval(eye,rimMaterial,-side*.037,.038,.053,.137,.141,.026)
    oval(eye,pupilMaterial,-side*.037,.038,.072,.111,.117,.022)
  }
  oval(head,charcoal,0,.475,headSurface(0,.475)+.009,.043,.023,.021)
  return {panda,body}
}

