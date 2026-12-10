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

export function createPandaKnight(scene) {
  const knight = new T.Group()
  // Apply the heading before the ready-stance and attack tilts.
  knight.rotation.order = 'YXZ'
  scene.add(knight)

  part(knight,ball,yellow,0,.78,0,.50,.51,.37)
  part(knight,ball,yellow,0,1.18,.065,.37,.13,.33)
  for (const side of [-1,1]) {
    part(knight,ball,blue,side*.31,.29,.04,.205,.285,.205).rotation.z = side*.25
    part(knight,ball,brightBlue,side*.33,.15,.21,.24,.145,.24).rotation.y = side*.19
    part(knight,ball,blue,side*.45,1.87,-.075,.22,.24,.18)
    part(knight,ball,deepBlue,side*.45,1.89,.061,.138,.159,.055)
  }
  part(knight,ball,blue,.45,.91,.02,.173,.32,.173).rotation.z = .33
  part(knight,ball,blue,-.45,.99,.14,.174,.27,.20).rotation.z = -.38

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
  sword.position.set(-.559,.845,.342)
  sword.rotation.y = -.72
  knight.add(sword)
  part(sword,ball,brightBlue,0,0,0,.133,.136,.136)
  part(sword,box,deepBlue,0,.015,.06,.103,.235,.1)
  part(sword,ball,gold,0,-.123,.06,.074,.059,.063)
  part(sword,box,gold,0,.155,.06,.315,.069,.106)
  part(sword,box,silver,0,.445,.06,.128,.52,.071)
  part(sword,tip,silver,0,.783,.06,.09,.165,.052).rotation.y = Math.PI/4

  const shield = new T.Group()
  shield.position.set(.44,.76,.34)
  shield.rotation.set(-.06,-.45,.19)
  knight.add(shield)
  part(shield,shieldShape,gold,0,0,0,1,1,1)
  part(shield,shieldShape,deepBlue,0,0,.055,.81,.81,.54)
  return {knight,sword}
}
