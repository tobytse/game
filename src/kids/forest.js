import * as T from 'three'
import {oval,material,white,gold,shiny,star} from './shapes.js'

const blush = material(0xff8ea2)
const cream = material(0xffefc1)
const sides = [-1,1]

// Taper the crowns of the ears and leaves, keeping their edges rounded.
const bud = new T.SphereGeometry(1,24,18)
const points = bud.attributes.position
for (let i=0;i<points.count;i++) {
  const taper = 1-.66*points.getY(i)
  points.setX(i,points.getX(i)*taper)
  points.setZ(i,points.getZ(i)*taper)
}
bud.computeVertexNormals()

function petal(root,color,x,y,z,w,h,d,tilt) {
  const mesh = oval(root,color,x,y,z,w,h,d)
  mesh.geometry = bud
  mesh.rotation.z = tilt
  return mesh
}

function curve(root,color,radius,a,b,c) {
  const path = new T.QuadraticBezierCurve3(...[a,b,c].map(p => new T.Vector3(...p)))
  root.add(new T.Mesh(new T.TubeGeometry(path,16,radius,8,false),color))
}

function face({figure,eyes},y,z,width=.30) {
  for (const side of sides) {
    const eye = new T.Group()
    eye.position.set(side*width,y,z)
    eye.rotation.y = side*.34
    figure.add(eye)
    eyes.push(eye)
    oval(eye,shiny,0,0,0,.091,.126,.06)
    oval(eye,white,-.022,.042,.054,.032,.037,.012)
    oval(eye,white,.035,-.049,.05,.014,.014,.01)
  }
}

function sprout(actor) {
  const {figure} = actor
  const mint = material(0x49dfb8)
  const jade = material(0x0fb594)
  const lime = material(0xbcee39)
  const grass = material(0x38bc54)
  oval(figure,mint,0,.945,0,.846,.863,.69)
  oval(figure,cream,0,.51,.425,.503,.334,.266).rotation.x = .32
  for (const side of sides) {
    oval(figure,jade,side*.371,.177,.179,.255,.182,.282)
    oval(figure,mint,side*.776,.777,.04,.172,.314,.202).rotation.z = side*.85
    oval(figure,blush,side*.494,1.015,.556,.115,.06,.038).rotation.y = side*.57
    for (let i=0;i<2;i++) {
      oval(figure,cream,side*(.409+.103*i),1.466-.107*i,.443+i*.006,.047,.049,.033)
    }
  }
  face(actor,1.181,.621,.319)
  oval(figure,shiny,0,1.038,.687,.121,.102,.03)
  oval(figure,blush,0,1,.707,.073,.04,.016)
  curve(figure,grass,.049,[0,1.73,0],[-.035,1.91,0],[.163,2.029,0])
  petal(figure,lime,.308,2.073,0,.179,.386,.098,-1.02)
  petal(figure,grass,-.216,1.953,-.036,.15,.29,.082,1.14)
  curve(figure,grass,.015,[.061,1.924,.067],[.224,2.089,.139],[.465,2.154,.052])
}

function fox(actor) {
  const {figure} = actor
  const ginger = material(0xff8226)
  const cocoa = material(0x783437)
  const coral = material(0xffada0)
  // A white brush tip curls up behind the cheek.
  oval(figure,ginger,.535,.513,-.54,.327,.589,.328).rotation.z = -.89
  petal(figure,white,.885,.895,-.534,.227,.438,.237,-.272)
  oval(figure,ginger,0,.624,0,.538,.544,.474)
  oval(figure,white,0,.654,.29,.37,.407,.222)
  oval(figure,ginger,0,1.346,.044,.796,.639,.605)
  for (const side of sides) {
    petal(figure,ginger,side*.542,1.863,-.036,.242,.437,.191,-side*.443)
    petal(figure,coral,side*.578,1.908,.071,.151,.266,.108,-side*.443)
    oval(figure,cocoa,side*.299,.164,.176,.213,.169,.25)
    oval(figure,ginger,side*.49,.628,.194,.161,.272,.163).rotation.z = side*.56
    oval(figure,cocoa,side*.589,.462,.221,.135,.137,.14)
    oval(figure,white,side*.391,1.143,.41,.443,.224,.195).rotation.z = side*.241
    oval(figure,blush,side*.486,1.205,.598,.102,.047,.027)
    oval(figure,white,side*.304,1.657,.541,.085,.037,.028).rotation.z = -side*.26
  }
  face(actor,1.424,.604)
  oval(figure,white,0,1.158,.562,.293,.214,.194)
  oval(figure,shiny,0,1.242,.745,.09,.058,.061)
  curve(figure,shiny,.016,[-.084,1.142,.748],[0,1.053,.762],[.084,1.142,.748])
}

function bee(actor) {
  const {figure,wings} = actor
  const honey = material(0xffcf21)
  const brown = material(0x643642)
  const blue = material(0x71cafa)
  const ice = material(0xd9ffff)
  oval(figure,honey,0,.662,0,.572,.549,.499)
  // Follow the curve of the abdomen so the bands wrap all the way around.
  for (const angle of [1.369,2.017]) {
    const band = new T.Mesh(new T.SphereGeometry(1,32,8,0,Math.PI*2,angle,.333),brown)
    band.scale.set(.578,.555,.505)
    band.position.y = .662
    figure.add(band)
  }
  oval(figure,honey,0,1.339,.041,.734,.608,.61)
  for (const side of sides) {
    oval(figure,brown,side*.293,.164,.15,.201,.169,.234)
    oval(figure,honey,side*.531,.747,.183,.127,.245,.141).rotation.z = side*.914
    oval(figure,blush,side*.438,1.24,.522,.106,.055,.032).rotation.y = side*.585
    curve(figure,brown,.033,[side*.214,1.853,0],[side*.26,2.094,0],[side*.471,2.159,0])
    oval(figure,brown,side*.478,2.162,0,.119,.119,.119)
    const wing = new T.Group()
    wings.push(wing)
    figure.add(wing)
    wing.position.set(side*.395,.782,-.206)
    for (const [x,y,h,angle] of [[.364,.375,.585,1.005],[.331,.023,.379,1.764]]) {
      for (const [color,z,size] of [[blue,0,1],[ice,.04,.847]]) {
        oval(wing,color,side*x,y,z,.224*size,h*size,.094).rotation.z = -side*angle
      }
    }
  }
  face(actor,1.394,.605,.274)
  curve(figure,shiny,.022,[-.109,1.281,.646],[0,1.146,.677],[.109,1.281,.646])
  for (let i=0;i<5;i++) {
    const a = i*Math.PI*.4
    oval(figure,white,.476+.118*Math.sin(a),1.741+.118*Math.cos(a),.334,.089,.104,.076).rotation.z = -a
  }
  oval(figure,gold,.476,1.741,.407,.092,.092,.063)
}

function unicorn(actor) {
  const {figure} = actor
  const lilac = material(0xb888ff)
  const pink = material(0xff86c9)
  const sky = material(0x6bceff)
  const peach = material(0xffc2d0)
  oval(figure,white,0,.635,0,.535,.563,.472)
  oval(figure,white,0,1.302,.06,.745,.626,.596)
  for (const side of sides) {
    petal(figure,white,side*.555,1.796,-.08,.183,.36,.132,-side*.372)
    petal(figure,pink,side*.582,1.813,.003,.108,.235,.073,-side*.372)
    oval(figure,lilac,side*.298,.169,.15,.213,.17,.244)
    oval(figure,white,side*.507,.666,.156,.16,.274,.172).rotation.z = side*.47
    oval(figure,lilac,side*.595,.474,.172,.149,.139,.169)
    oval(figure,blush,side*.472,1.191,.507,.099,.052,.032).rotation.y = side*.64
  }
  face(actor,1.349,.598,.334)
  oval(figure,peach,0,1.125,.574,.316,.198,.199)
  for (const side of sides) oval(figure,blush,side*.116,1.168,.755,.033,.039,.021)
  curve(figure,shiny,.014,[-.077,1.081,.77],[0,1.017,.78],[.077,1.081,.77])
  for (const [i,color] of [sky,lilac,pink].entries()) {
    oval(figure,color,.608+i*.045,.371+i*.114,-.508,.436,.194,.168).rotation.z = -.309
    oval(figure,color,.577+i*.069,1.522-i*.194,-.172,.239,.306,.261).rotation.z = .39
    oval(figure,color,.32-i*.237,1.751+i*.014,.423,.158,.284,.153).rotation.z = .87
  }
  for (let i=0;i<5;i++) {
    const r = .144-i*.022
    oval(figure,gold,0,1.917+i*.088,.175,r,.094,r).rotation.z = .216
  }
  const pendant = new T.Mesh(star,gold)
  pendant.position.set(0,.694,.466)
  pendant.scale.setScalar(.149)
  figure.add(pendant)
}

export const forest = {sprout,fox,bee,unicorn}
