import * as T from 'three'

const ball = new T.SphereGeometry(1,20,14)
const plate = new T.IcosahedronGeometry(1,1)
const diamond = new T.OctahedronGeometry(1)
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
const gold = metal(0xe5a441)
const silver = metal(0xb7cbd7)
const armorBlue = new T.MeshStandardMaterial({color:0x366ed8,roughness:.52,metalness:.22,flatShading:true})

function shieldGeometry() {
  const outline = new T.Shape()
  outline.moveTo(0,.36)
  outline.lineTo(.32,.16)
  outline.lineTo(.26,-.13)
  outline.lineTo(0,-.36)
  outline.lineTo(-.26,-.13)
  outline.lineTo(-.32,.16)
  outline.closePath()
  return new T.ExtrudeGeometry(outline,{
    depth:.055,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:1,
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

  part(knight,ball,deepBlue,0,.76,0,.48,.48,.36)
  part(knight,plate,armorBlue,0,.84,.145,.48,.381,.34)
  part(knight,plate,silver,0,1.13,.14,.35,.088,.258)
  part(knight,plate,silver,0,.515,.12,.401,.084,.284)
  for (const side of [-1,1]) {
    part(knight,ball,blue,side*.31,.29,.04,.205,.285,.205).rotation.z = side*.25
    part(knight,ball,brightBlue,side*.33,.15,.21,.24,.145,.24).rotation.y = side*.19
    part(knight,ball,blue,side*.45,1.87,-.075,.22,.24,.18)
    part(knight,ball,deepBlue,side*.45,1.89,.061,.138,.159,.055)
  }
  const shieldArm = part(knight,ball,blue,.45,.91,.02,.173,.32,.173)
  const swordArm = part(knight,ball,blue,-.45,.99,.14,.174,.27,.20)
  shieldArm.rotation.z = .33
  swordArm.rotation.z = -.38
  part(knight,plate,silver,.44,1.13,.045,.205,.154,.20).rotation.z = -.12
  part(knight,plate,silver,-.44,1.17,.12,.205,.154,.20).rotation.z = .12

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
  const bladeTip = part(sword,tip,silver,0,.783,.06,.09,.165,.052)
  bladeTip.rotation.y = Math.PI/4
  const point = new T.Vector3(0,bladeTip.position.y+bladeTip.scale.y/2,bladeTip.position.z)
  const bladeAxis = point.clone().normalize()
  const grip = new T.Vector3(-.30,1.04,.57)
  const armOffset = new T.Vector3(-.05,.08,-.16)
  const reach = new T.Vector3()
  const direction = new T.Vector3()
  const orientation = new T.Quaternion()

  const shield = new T.Group()
  shield.position.set(.44,.76,.34)
  shield.rotation.set(-.06,-.45,.19)
  knight.add(shield)
  part(shield,shieldShape,silver,0,0,0,1,1,1)
  part(shield,shieldShape,armorBlue,0,0,.055,.81,.81,.54)
  part(shield,diamond,silver,0,0,.091,.08,.115,.035)
  const throwPoint = new T.Vector3(-.38,1.28,.80)
  const nuggetOffset = new T.Vector3(-.10,.035,.12)
  function poseHug(amount) {
    shieldArm.position.set(.45-amount*.1,.91+amount*.13,.02+amount*.43)
    swordArm.position.set(-.45+amount*.1,.99+amount*.08,.14+amount*.34)
    shieldArm.rotation.set(amount*1.12,0,.33*(1-amount))
    swordArm.rotation.set(amount*1.16,0,-.38*(1-amount))
    // Move the weapons away from the monster while the paws reach around it.
    sword.position.set(-.559+amount*.2,.845,.342-amount*.70)
    shield.position.set(.44-amount*.1,.76,.34-amount*.69)
  }
  function poseStrike(amount,contact) {
    knight.worldToLocal(reach.copy(contact))
    orientation.setFromUnitVectors(bladeAxis,direction.subVectors(reach,grip).normalize())
    // Put the point of the blade on the monster and keep the paw on the grip.
    reach.sub(direction.copy(point).applyQuaternion(orientation))
    sword.position.lerp(reach,amount)
    sword.quaternion.slerp(orientation,amount)
    swordArm.position.lerp(reach.add(armOffset),amount)
    swordArm.rotation.x = 1.03*amount
    swordArm.rotation.z *= 1-amount
  }
  function poseThrow(wind,reach,held,origin) {
    swordArm.position.set(-.45+reach*.17,.99+wind*.42+reach*.255,.14-wind*.34+reach*.54)
    swordArm.rotation.set(reach*1.19-wind*.40,0,-.38+reach*.30)
    // The sword stays by the hip while its paw throws.
    const stow = Math.min(1,wind+reach)
    sword.position.set(-.559,.845-stow*.32,.342-stow*.65)
    sword.rotation.x -= stow*.36
    if (held) origin.copy(swordArm.position).add(nuggetOffset)
    else origin.copy(throwPoint)
    knight.localToWorld(origin)
  }
  function poseStudy(amount,contact) {
    knight.worldToLocal(reach.copy(contact))
    shieldArm.position.lerp(reach,amount)
    shieldArm.rotation.z = .33+amount*.75
    shield.position.z -= amount*.39
  }
  return {knight,sword,poseHug,poseStrike,poseThrow,poseStudy}
}
