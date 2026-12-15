import * as T from 'three'
import {createPandaKnight} from '../panda-knight.js'
import {createBeanPanda} from '../bean-panda.js'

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

function addDragon() {
  const dragon = new T.Group()
  const purple = material(0xa073e7)
  const violet = material(0x7041b7)
  const belly = material(0xffe7bc)
  const pink = material(0xff8ea9)
  const wings = []
  const eyes = []
  oval(dragon,purple,0,.68,0,.58,.62,.51)
  oval(dragon,belly,0,.64,.32,.445,.485,.224)
  oval(dragon,purple,.39,.36,-.56,.32,.25,.61).rotation.y = -.83
  oval(dragon,purple,.85,.48,-.94,.18,.31,.17).rotation.z = -.45
  oval(dragon,gold,.94,.72,-.95,.11,.16,.13)
  oval(dragon,purple,0,1.37,.05,.81,.70,.66)
  const smile = new T.QuadraticBezierCurve3(
    new T.Vector3(-.103,1.28,.705),new T.Vector3(0,1.14,.73),new T.Vector3(.103,1.28,.705))
  dragon.add(new T.Mesh(new T.TubeGeometry(smile,16,.024,10,false),shiny))
  for (const side of [-1,1]) {
    oval(dragon,purple,side*.34,.19,.17,.24,.205,.29)
    oval(dragon,purple,side*.54,.68,.21,.15,.25,.18).rotation.z = side*.65
    oval(dragon,violet,side*.64,1.72,-.10,.22,.31,.165).rotation.z = side*-.88
    oval(dragon,pink,side*.692,1.76,-.008,.11,.19,.103).rotation.z = side*-.88
    // Curved, rounded horns.
    for (let i=0; i<8; i++) {
      const t = i/7
      const r = .15-.09*t
      oval(dragon,gold,side*(.38+.14*t*t),1.924+.33*t,.10-.13*t,r,r,r)
    }
    const eye = new T.Group()
    eye.position.set(side*.297,1.435,.662)
    eye.rotation.y = side*.34
    dragon.add(eye)
    eyes.push(eye)
    oval(eye,shiny,0,0,0,.094,.131,.059)
    oval(eye,white,-.024,.05,.052,.032,.037,.013)
    oval(eye,white,.034,-.051,.05,.013,.012,.01)
    oval(dragon,pink,side*.462,1.26,.579,.102,.049,.033).rotation.y = side*.56
    oval(dragon,white,side*.074,1.232,.711,.024,.041,.022)
    const wing = new T.Group()
    dragon.add(wing)
    wing.position.set(side*.44,.74,-.24)
    wings.push(wing)
    for (let i=0;i<3;i++) {
      oval(wing,violet,side*(.28-.055*i),.15-i*.12,0,.365-i*.023,.128,.085).rotation.z = side*(.55-.3*i)
    }
  }
  for (const [x,y,r] of [[0,1.87,.064],[-.132,1.82,.039],[.132,1.82,.039]]) {
    oval(dragon,belly,x,y,.52,r,r,.026).rotation.x = -.64
  }
  return {dragon,eyes,wings}
}

function groundShadow() {
  const surface = document.createElement('canvas')
  surface.width = surface.height = 128
  const brush = surface.getContext('2d')
  const fade = brush.createRadialGradient(64,64,0,64,64,63)
  fade.addColorStop(0,'rgba(44,49,10,.72)')
  fade.addColorStop(.46,'rgba(53,69,12,.51)')
  fade.addColorStop(1,'rgba(69,97,0,0)')
  brush.fillStyle=fade
  brush.fillRect(0,0,128,128)
  const texture = new T.CanvasTexture(surface)
  texture.colorSpace = T.SRGBColorSpace
  return new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
    map:texture,transparent:true,depthWrite:false,
  }))
}

export function createScene(canvas,game) {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1,1,1,-1,1,4000)
  camera.position.z = 2000
  const sun = new T.DirectionalLight(0xfff6e1,2.25)
  sun.position.set(-4,8,5)
  const rim = new T.DirectionalLight(0xfffcff,1.85)
  rim.position.set(2,3,-4)
  scene.add(new T.HemisphereLight(0xfffcff,0xffe2d2,1.64),sun,rim)

  function actor() {
    const root = new T.Group()
    const shadow = groundShadow()
    scene.add(root,shadow)
    root.rotation.x = .17
    return {root,shadow}
  }
  const hero = actor()
  const friend = actor()
  const opponent = actor()
  const {knight,sword} = createPandaKnight(hero.root)
  sword.visible = false
  const wand = new T.Group()
  knight.add(wand)
  wand.position.set(-.56,.94,.34)
  wand.rotation.z = .31
  oval(wand,gold,0,.143,0,.036,.355,.036)
  const wandStar = new T.Mesh(star,gold)
  wandStar.scale.setScalar(.247)
  wandStar.position.y = .56
  wand.add(wandStar)
  const {panda,body} = createBeanPanda()
  friend.root.add(panda)
  const {dragon,eyes,wings} = addDragon()
  opponent.root.add(dragon)
  const colors = [gold,material(0x2ce9d2),white]
  const sparkles = Array.from({length:15},(_,i) => {
    const mesh = new T.Mesh(star,colors[i%3])
    scene.add(mesh)
    mesh.visible = false
    return mesh
  })

  let unit
  let renderedMode
  const panel = document.getElementById('panel')
  function place({root,shadow},x,y,scale,radius) {
    root.position.set(x,y,0)
    root.scale.setScalar(scale)
    shadow.position.set(x,y-scale*.05,-420)
    shadow.scale.set(scale*radius,scale*radius*.29,1)
  }
  function resize() {
    renderedMode = undefined
    const width = game.clientWidth
    const height = game.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    renderer.setSize(width,height,false)
    camera.left = -width/2
    camera.right = width/2
    camera.top = height/2
    camera.bottom = -height/2
    camera.updateProjectionMatrix()
    const narrow = width/height <= 1.1
    const side = narrow ? Math.min(width*.305,height*.19) : Math.min(width*.35,height*.602)
    const floor = -height*(narrow ? .25 : .164)
    unit = narrow ? Math.min(width*.172,height*.085) : Math.min(width*.101,height*.165)
    place(hero,-side,floor,unit,1.04)
    place(friend,-side+unit*.81,floor-unit*.84,unit*.49,1.96)
    friend.root.position.z = unit*1.67
    place(opponent,side-unit*.24,floor-unit*.25,unit*.91,1.22)
  }
  new ResizeObserver(resize).observe(game)
  resize()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const invalidate = () => { renderedMode = undefined }
  canvas.addEventListener('webglcontextrestored',invalidate)
  reduced.addEventListener('change',invalidate)
  let start = -Infinity
  function fly(time) {
    const destination = opponent.root.position
    sparkles.forEach((spark,i) => {
      const shot = i < 2
      const fraction = shot ? (time-.14-i*.09)/.42 : (time-.56)/.46
      spark.visible = fraction >= 0 && fraction <= 1
      if (!spark.visible) return
      const size = shot ? (i ? .135 : .2) : .11*(1-fraction)
      spark.scale.setScalar(unit*size)
      spark.rotation.z = fraction*(shot ? 5 : 2)+i
      const arc = Math.sin(fraction*Math.PI)
      if (shot) {
        spark.position.lerpVectors((i ? friend : hero).root.position,destination,fraction)
        spark.position.y += unit*((i ? .5 : 1.5)*(1-fraction)+fraction+arc*(i ? -.25 : .82))
      } else {
        const angle = i*2*Math.PI/13
        spark.position.set(destination.x+Math.cos(angle)*unit*(.4+1.28*fraction),
          destination.y+unit*(1+Math.sin(angle)*1.25*fraction+.6*arc),0)
      }
      spark.position.z = 440
    })
  }

  let lastFrame = -Infinity
  function draw(now) {
    if (document.hidden || panel.open || now-lastFrame < 32) return
    // A still scene only needs updating on a pose change or resize.
    if (reduced.matches && renderedMode === game.dataset.mode) return
    renderedMode = game.dataset.mode
    const time = reduced.matches ? Infinity : (now-start)/1000
    const active = time >= 0 && time < 1.1
    lastFrame = now
    const t = reduced.matches ? 0 : now/1000
    const jump = active ? Math.sin(Math.PI*Math.min(time/.56,1)) : 0
    const impact = time >= .56 && time < 1 ? Math.sin(Math.PI*(time-.56)/.44) : 0
    const teaching = game.dataset.mode === 'help'
    knight.rotation.y = (teaching ? .13 : .49)+jump*.52
    knight.rotation.z = .018*Math.sin(2*t)-jump*.19
    knight.position.set(jump*.47,jump*.39,0)
    knight.scale.y = 1+.015*Math.sin(3*t)
    wand.rotation.z = .29+.09*Math.sin(2.8*t)-jump*1.58-(teaching ? .32 : 0)
    panda.rotation.y = .52+.038*Math.sin(t*1.8)
    panda.rotation.z = teaching ? .08*Math.sin(t*3) : 0
    panda.position.set(.95*jump,.67*jump,0)
    body.scale.y = 1+.06*Math.sin(t*2.45)
    dragon.rotation.y = -.45+.061*Math.sin(t*1.6)
    dragon.rotation.z = -.24*impact+.029*Math.sin(2*t)
    dragon.position.set(.48*impact,.26*impact,0)
    dragon.scale.y = 1+.029*Math.sin(t*2.75)-.075*impact
    const blink = Math.pow(Math.max(0,Math.sin(1.6*t)),180)
    for (const eye of eyes) eye.scale.y = 1-.93*Math.max(blink,impact)
    wings[0].rotation.z = .17*Math.sin(t*4)
    wings[1].rotation.z = -wings[0].rotation.z
    fly(time)
    renderer.render(scene,camera)
  }
  renderer.setAnimationLoop(draw)
  return {attack() { if (!reduced.matches) start = performance.now() }}
}
