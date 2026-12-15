import * as T from 'three'
import {oval,material,white,gold,shiny,star} from './shapes.js'

const blush = material(0xff6c8a)
const sides = [-1,1]

function arc(parent,color,a,b,c,radius) {
  const path = new T.QuadraticBezierCurve3(...[a,b,c].map(point => new T.Vector3(...point)))
  parent.add(new T.Mesh(new T.TubeGeometry(path,14,radius,8,false),color))
}

function face({figure,eyes},x,y,z,cheekX,cheekY,cheekZ) {
  for (const side of sides) {
    const eye = new T.Group()
    eye.position.set(side*x,y,z)
    eye.rotation.y = side*.34
    figure.add(eye)
    eyes.push(eye)
    oval(eye,shiny,0,0,0,.092,.121,.056)
    oval(eye,white,-.025,.045,.051,.031,.035,.013)
    oval(eye,white,.032,-.04,.052,.014,.014,.009)
    oval(figure,blush,side*cheekX,cheekY,cheekZ,.099,.05,.03).rotation.y = side*.6
  }
}

function flipper({figure,wings},color,side,x,y,z,width,length,angle) {
  const fin = new T.Group()
  fin.position.set(side*x,y,z)
  figure.add(fin)
  wings.push(fin)
  oval(fin,color,side*length*.44,-length*.26,0,length,width,width*.78).rotation.z = side*angle
}

function whale(pet) {
  const {figure} = pet
  const blue = material(0x16c7d7)
  const teal = material(0x119fca)
  const water = material(0x5de3ff)
  oval(figure,blue,0,.805,.06,.855,.77,.85)
  oval(figure,white,0,.421,.286,.703,.432,.644)
  // The tail curves up over the water behind the calf.
  oval(figure,blue,.39,.69,-.62,.342,.312,.602).rotation.y = -.75
  oval(figure,blue,.734,.982,-.86,.18,.398,.183).rotation.z = -.42
  for (const side of sides) {
    oval(figure,teal,.833+side*.143,1.345,-.895,.235,.131,.14).rotation.z = side*.62
    flipper(pet,teal,side,.694,.61,.24,.14,.275,-.59)
    // Two arcs and a few separate droplets form the water spout.
    arc(figure,water,[0,1.5,0],[side*.08,2.05,0],[side*.365,1.885,0],.056)
    oval(figure,water,side*.356,1.883,0,.093,.135,.093).rotation.z = side*.85
    oval(figure,water,side*.53,1.71,0,.064,.08,.064)
    oval(figure,water,side*.48,2.096,0,.049,.049,.049)
    oval(figure,white,side*.316,1.937,.077,.029,.029,.016)
    oval(figure,water,side*.576,1.207,.497,.085,.07,.035).rotation.y = side*.82
    oval(figure,water,side*.678,1.106,.457,.047,.047,.036)
  }
  oval(figure,water,0,2.137,0,.094,.132,.09)
  oval(figure,white,-.026,2.192,.076,.025,.036,.012)
  face(pet,.324,.976,.824,.526,.82,.728)
  arc(figure,shiny,[-.123,.811,.902],[0,.652,.954],[.123,.811,.902],.025)
}

function axolotl(pet) {
  const {figure} = pet
  const pink = material(0xffaecf)
  const rose = material(0xe93777)
  const petals = material(0xff7e9c)
  oval(figure,pink,0,.646,0,.516,.596,.479)
  oval(figure,white,0,.593,.299,.394,.436,.209)
  oval(figure,petals,.494,.408,-.564,.49,.311,.168).rotation.y = .645
  oval(figure,pink,.47,.32,-.509,.39,.192,.195).rotation.y = .645
  oval(figure,pink,0,1.449,.04,.76,.616,.595)
  for (const side of sides) {
    // Three feathery external gills fan out on each side of the head.
    for (const [x,y,a] of [[.68,1.888,1.05],[.832,1.548,.23],[.792,1.2,-.5]]) {
      const gill = new T.Group()
      gill.position.set(side*x,y,-.058)
      gill.rotation.z = side*a
      figure.add(gill)
      oval(gill,rose,0,0,0,.335,.149,.12)
      oval(gill,petals,side*-.032,0,.104,.239,.05,.037)
      for (const dir of sides) {
        oval(gill,rose,side*.06,dir*.12,0,.147,.074,.079).rotation.z = side*dir*.59
      }
    }
    oval(figure,pink,side*.292,.16,.164,.223,.18,.266)
    oval(figure,pink,side*.49,.685,.185,.158,.288,.151).rotation.z = side*.836
    oval(figure,white,side*.094,1.802,.511,.044,.043,.025)
  }
  face(pet,.308,1.509,.578,.448,1.331,.512)
  arc(figure,shiny,[-.13,1.377,.626],[0,1.237,.637],[.13,1.377,.626],.025)
}

function penguin(pet) {
  const {figure} = pet
  const blue = material(0x429dde)
  const ice = material(0x93ecff)
  const red = material(0xf33f46)
  const ruby = material(0xba2351)
  oval(figure,blue,0,.622,0,.597,.603,.536)
  oval(figure,white,0,.608,.229,.499,.567,.344)
  oval(figure,blue,0,1.238,.041,.702,.629,.611)
  for (const side of sides) {
    oval(figure,gold,side*.292,.131,.204,.226,.144,.289)
    flipper(pet,blue,side,.522,.703,.052,.15,.348,-.99)
    oval(figure,white,side*.219,1.245,.42,.349,.355,.257)
    oval(figure,ice,side*.509,1.473,.351,.093,.066,.056)
  }
  face(pet,.248,1.305,.67,.392,1.175,.639)
  oval(figure,gold,0,1.213,.692,.145,.082,.129)
  // A trailing scarf with contrasting end stripes and a little knot.
  const scarf = new T.Group()
  scarf.position.set(.338,.658,.504)
  scarf.rotation.z = .455
  figure.add(scarf)
  oval(scarf,ruby,0,0,0,.142,.329,.082)
  oval(scarf,gold,0,-.113,.006,.14,.04,.081)
  oval(scarf,gold,0,-.191,.013,.117,.026,.065)
  oval(figure,red,0,.9,.035,.644,.16,.615)
  oval(figure,red,.324,.867,.505,.169,.157,.137)
  // The hat leans towards its pompom.
  oval(figure,red,.084,1.756,-.01,.56,.351,.503).rotation.z = .15
  oval(figure,ruby,.005,1.684,.029,.657,.121,.588)
  oval(figure,red,0,1.714,.039,.668,.124,.6)
  for (let i = -2; i <= 2; i++) {
    const a = i*.39
    oval(figure,ruby,Math.sin(a)*.652,1.71,.039+Math.cos(a)*.589,.021,.084,.03).rotation.y = a
  }
  oval(figure,white,.337,2.108,.02,.188,.188,.188)
}

function otter(pet) {
  const {figure} = pet
  const fur = material(0xbf713b)
  const caramel = material(0xdf8b4e)
  const dark = material(0x6d3724)
  const cream = material(0xffe4ae)
  oval(figure,fur,0,.649,0,.546,.61,.484)
  oval(figure,cream,0,.591,.255,.402,.468,.247)
  oval(figure,fur,.433,.204,-.477,.268,.175,.535).rotation.y = -.974
  oval(figure,caramel,0,1.483,.038,.788,.708,.63)
  for (const side of sides) {
    oval(figure,fur,side*.573,1.929,-.066,.253,.249,.157)
    oval(figure,dark,side*.608,1.942,.026,.16,.164,.094)
    oval(figure,fur,side*.306,.158,.174,.222,.172,.272)
    oval(figure,fur,side*.471,.684,.235,.16,.318,.16).rotation.x = -.842
    oval(figure,cream,side*.13,1.297,.549,.231,.214,.192)
    arc(figure,dark,[0,1.29,.742],[side*.055,1.178,.755],[side*.122,1.268,.744],.017)
    for (const dir of sides) {
      oval(figure,dark,side*.674,1.278+dir*.071,.379,.222,.015,.017).rotation.z = side*dir*.217
    }
  }
  face(pet,.305,1.556,.614,.46,1.376,.536)
  oval(figure,shiny,0,1.365,.737,.113,.075,.062)
  oval(figure,white,-.03,1.388,.794,.027,.013,.01)
  const treasure = new T.Mesh(star,gold)
  treasure.position.set(0,.634,.605)
  treasure.rotation.z = -.151
  treasure.scale.setScalar(.398)
  figure.add(treasure)
  for (const side of sides) {
    oval(figure,caramel,side*.383,.657,.563,.159,.15,.168)
    oval(figure,shiny,side*.098,.622,.706,.026,.051,.022)
  }
}

export const ocean = {whale,axolotl,penguin,otter}
