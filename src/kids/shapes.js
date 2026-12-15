import * as T from 'three'

const sphere = new T.SphereGeometry(1,32,22)
const material = color => new T.MeshStandardMaterial({color,roughness:.68})
const gold = material(0xffb419)
const white = material(0xfff9ed)
const shiny = new T.MeshStandardMaterial({color:0x23173a,roughness:.23})

function oval(parent,color,x,y,z,width,height,depth) {
  const mesh = new T.Mesh(sphere,color)
  mesh.position.set(x,y,z)
  mesh.scale.set(width,height,depth)
  parent.add(mesh)
  return mesh
}

function starShape() {
  const shape = new T.Shape()
  for (let i=0; i<10; i++) {
    const angle = i*Math.PI/5
    const radius = i%2 ? .52 : .91
    const x = Math.sin(angle)*radius
    const y = Math.cos(angle)*radius
    if (i) shape.lineTo(x,y)
    else shape.moveTo(x,y)
  }
  shape.closePath()
  return new T.ExtrudeGeometry(shape,{
    depth:.13,bevelThickness:.09,bevelSize:.09,bevelSegments:4,
  })
}
const star = starShape()

export {oval,material,white,gold,shiny,star}
