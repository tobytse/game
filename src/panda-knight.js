import * as T from 'three'

const ball = new T.SphereGeometry(1,20,14)
const box = new T.BoxGeometry()
const tip = new T.ConeGeometry(1,1,4)
const fabric = color => new T.MeshStandardMaterial({color,roughness:.94})
const metal = color => new T.MeshStandardMaterial({color,roughness:.42,metalness:.36})
const blue = fabric(0x1d5d96)
const brightBlue = fabric(0x2575af)
const deepBlue = fabric(0x153f67)
const cream = fabric(0xffe9bc)
const ivory = fabric(0xfff2d2)
const peach = fabric(0xd98963)
const eyes = fabric(0x312021)
const yellow = fabric(0xf4b82a)
const pink = fabric(0xe75172)
const orange = fabric(0xe97039)
const leaf = fabric(0x315b44)
const gold = metal(0xe5a441)
const silver = metal(0xb7cbd7)

function shieldGeometry() {
  const outline = new T.Shape()
  outline.moveTo(-.3,.21)
  outline.quadraticCurveTo(0,.36,.3,.21)
  outline.lineTo(.28,-.04)
  outline.quadraticCurveTo(.23,-.26,0,-.36)
  outline.quadraticCurveTo(-.23,-.26,-.28,-.04)
  outline.closePath()
  return new T.ExtrudeGeometry(outline,{
    depth:.055,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2,curveSegments:8,
  })
}
const shieldShape = shieldGeometry()

function part(parent,geometry,material,x,y,z,sx,sy,sz) {
  const model = new T.Mesh(geometry,material)
  model.position.set(x,y,z)
  model.scale.set(sx,sy,sz)
  parent.add(model)
  return model
}

function flower(parent,material,x,y,z,size,tilt=0) {
  const bloom = new T.Group()
  bloom.position.set(x,y,z)
  bloom.rotation.z = tilt
  bloom.scale.setScalar(size)
  parent.add(bloom)

  const petals = new T.InstancedMesh(ball,material,5)
  const petal = new T.Object3D()
  for (let i=0; i<5; i++) {
    const angle = i * Math.PI * 2 / 5
    petal.position.set(Math.sin(angle)*.082,Math.cos(angle)*.082,0)
    petal.scale.set(.059,.09,.022)
    petal.rotation.z = -angle
    petal.updateMatrix()
    petals.setMatrixAt(i,petal.matrix)
  }
  bloom.add(petals)
  part(bloom,ball,gold,0,0,.028,.035,.035,.026)
}

export function createPandaKnight(scene) {
  const knight = new T.Group()
  scene.add(knight)

  part(knight,ball,yellow,0,.78,0,.50,.51,.37)
  part(knight,ball,yellow,0,1.18,.065,.37,.13,.33)
  part(knight,ball,leaf,.07,.63,.36,.13,.046,.023).rotation.z = -.54
  part(knight,ball,leaf,.27,.79,.314,.082,.041,.021).rotation.z = .65
  flower(knight,pink,.10,.83,.365,1.38,.22)
  flower(knight,orange,-.29,.96,.281,.7,-.37)
  for (const side of [-1,1]) {
    part(knight,ball,blue,side*.31,.29,.04,.205,.285,.205).rotation.z = side*.25
    part(knight,ball,brightBlue,side*.33,.15,.21,.24,.145,.24).rotation.y = side*.19
    part(knight,ball,blue,side*.45,1.87,-.075,.22,.24,.18)
    part(knight,ball,deepBlue,side*.45,1.89,.061,.138,.159,.055)
  }
  part(knight,ball,blue,-.45,.91,.02,.173,.32,.173).rotation.z = -.33
  part(knight,ball,blue,.45,.99,.045,.174,.27,.18).rotation.z = .38

  part(knight,ball,cream,0,1.49,.02,.53,.44,.405)
  part(knight,ball,ivory,-.038,1.91,.02,.071,.144,.068).rotation.z = .3
  part(knight,ball,cream,.035,1.94,.016,.065,.131,.066).rotation.z = -.38
  for (const side of [-1,1]) {
    const patch = part(knight,ball,blue,side*.218,1.525,.367,.136,.169,.054)
    patch.rotation.set(-.07,side*.37,side*.27)
    part(knight,ball,eyes,side*.193,1.565,.419,.059,.075,.038)
    part(knight,ball,ivory,side*.193-.012,1.59,.456,.019,.022,.011)
  }
  part(knight,ball,ivory,0,1.357,.374,.258,.169,.154)
  part(knight,ball,peach,0,1.424,.507,.102,.068,.053)
  part(knight,ball,eyes,0,1.316,.52,.052,.022,.014)

  const sword = new T.Group()
  sword.position.set(.559,.845,.197)
  knight.add(sword)
  part(sword,ball,brightBlue,0,0,0,.133,.136,.136)
  part(sword,box,deepBlue,0,.015,.06,.103,.235,.1)
  part(sword,ball,gold,0,-.123,.06,.074,.059,.063)
  part(sword,box,gold,0,.155,.06,.315,.069,.106)
  part(sword,box,silver,0,.445,.06,.128,.52,.071)
  part(sword,tip,silver,0,.783,.06,.09,.165,.052).rotation.y = Math.PI/4

  const shield = new T.Group()
  shield.position.set(-.53,.76,.189)
  shield.rotation.set(-.06,-.13,-.19)
  knight.add(shield)
  part(shield,shieldShape,gold,0,0,0,1,1,1)
  part(shield,shieldShape,deepBlue,0,0,.055,.81,.81,.54)
  flower(shield,pink,0,.005,.104,1.22,.2)
  return {knight,sword}
}
