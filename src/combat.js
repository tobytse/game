import * as T from 'three'
import {FontLoader} from 'three/addons/loaders/FontLoader.js'
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js'
import hugFont from './hug-font.json'
import {collections} from './questions.js'
import {createPandaKnight} from './panda-knight.js'
import {createBeanPanda} from './bean-panda.js'
import {HUG_APPROACH_MS,HUG_HOLD_MS,HUG_RETREAT_MS,MONSTER_SWAP_MS} from './arena-motion.js'

const hugContact = HUG_APPROACH_MS / 1000
const hugRelease = (HUG_APPROACH_MS + HUG_HOLD_MS) / 1000
const hugEnd = (HUG_APPROACH_MS + HUG_HOLD_MS + HUG_RETREAT_MS) / 1000
const nuggetLaunch = .23
const nuggetImpact = .53
const nuggetEnd = .81
const collectionPalettes = {
  ports:[0x4e7359,0xc4f77a,'horns'], iana:[0x75643b,0xffd278,'spikes'],
  'private-ip':[0x41795f,0x91f9ce,'ears'], 'special-ip':[0x7c6248,0xe8f586,'ears'],
  laws:[0x723b4c,0xff9075,'horns'], privacy:[0x505692,0xcac2ff,'wings'],
  cables:[0x735348,0xffb871,'spikes'], 'ip-law':[0x715125,0xffd488,'crest'],
  intel:[0x51496e,0xb78aff,'wings'], evidence:[0x535d6a,0xf6d9a7,'crest'],
  incident:[0x87443b,0xff865a,'wings'], identity:[0x356a78,0x7df5ff,'crest'],
  scap:[0x536640,0xdfff92,'spikes'], interfaces:[0x38557b,0x8de0ff,'ears'],
  nist:[0x485372,0xafaefe,'horns'], crypto:[0x623a78,0xdd9bff,'spikes'],
  eal:[0x785338,0xffdb86,'wings'], cmm:[0x406779,0x8af0dc,'crest'],
  sase:[0x356889,0x93edff,'wings'],
}
const palettes = collections.map(({id}) => collectionPalettes[id])
const views = [[0,2.75,9],[1.7,2.5,8],[-1.7,2.6,8],[0,4.6,8],[-2.5,1.95,8.9]]
const box = new T.BoxGeometry()
const crystal = new T.OctahedronGeometry(1,0)
const sphere = new T.IcosahedronGeometry(1,0)
const breading = new T.IcosahedronGeometry(1,1)
const portal = new T.RingGeometry(.75,1,32)
const taper = new T.ConeGeometry(1,1,5)
function mesh(parent,geo,color,x,y,z,sx,sy,sz,glow = false) {
  const material = glow ? new T.MeshBasicMaterial({color}) :
    new T.MeshStandardMaterial({color,roughness:.65,metalness:.23,flatShading:true})
  const part = new T.Mesh(geo,material)
  part.position.set(x,y,z)
  part.scale.set(sx,sy,sz)
  parent.add(part)
  return part
}
function makeHugEffect(scene) {
  const font = new FontLoader().parse(hugFont)
  const geometry = new TextGeometry('Ju~',{
    font,size:.40,depth:.12,curveSegments:5,bevelEnabled:true,bevelThickness:.024,bevelSize:.024,bevelSegments:1,
  }).center()
  const face = new T.MeshStandardMaterial({color:0xffda8e,emissive:0xc58330,emissiveIntensity:.23,roughness:.5,metalness:.27})
  const edges = new T.MeshStandardMaterial({color:0xa36836,roughness:.46,metalness:.34,flatShading:true})
  const effect = new T.Group()
  effect.add(new T.Mesh(geometry,[face,edges]))
  mesh(effect,crystal,0x9bffce,-.73,-.04,.05,.074,.14,.074)
  mesh(effect,crystal,0xaaf9dc,.73,.13,-.07,.060,.11,.060)
  scene.add(effect)
  return effect
}
function makeNugget(scene) {
  const nugget = new T.Group()
  mesh(nugget,breading,0xd8822c,-.11,0,0,.26,.20,.16).rotation.z = -.23
  mesh(nugget,breading,0xf1ae50,.13,-.03,.012,.23,.16,.15).rotation.z = .20
  const crumbs = [
    [-.24,.09,.12],[-.12,-.11,.13],[-.07,.10,.14],[.03,-.034,.16],
    [.15,.053,.14],[.25,-.10,.10],[.28,.034,.11],
  ]
  crumbs.forEach(([x,y,z],i) => {
    mesh(nugget,sphere,i%2 === 0 ? 0xa75b24 : 0xffc86d,x,y,z,.050,.039,.029)
  })
  nugget.visible = false
  scene.add(nugget)
  return nugget
}
function makeStudyCard(scene) {
  const card = new T.Group()
  mesh(card,box,0xad7540,0,0,0,.91,.69,.055)
  mesh(card,box,0xffe2a8,0,0,.037,.83,.61,.022,true)
  mesh(card,box,0xbaa16f,0,.06,.054,.51,.039,.011,true)
  mesh(card,box,0xbaa16f,-.08,-.08,.054,.35,.039,.011,true)
  mesh(card,crystal,0x668ec5,0,0,-.044,.12,.15,.028,true)
  scene.add(card)
  return card
}
function monsterModel(index) {
  const [body,energy,trait] = palettes[index]
  const monster = new T.Group()
  const width = .65 + (index % 4)*.09
  const height = .52 + (index % 3)*.16
  mesh(monster,sphere,body,.12,.60,0,width,height,.51)
  mesh(monster,sphere,body,-.27,1.09,.06,.54,.47,.45)
  mesh(monster,box,0x252437,-.40,.96,.44,.45,.13,.08).rotation.z = -.17
  for (const sign of [-1,1]) {
    mesh(monster,box,energy,-.27+sign*.17,1.19,.414,.13,.064,.05,true).rotation.z = sign*.29
    mesh(monster,crystal,body,.28*sign,.25,.14,.36,.25,.37)
    if (trait === 'horns' || trait === 'ears') {
      mesh(monster,taper,energy,-.27+sign*.31,1.50,.01,.14,trait === 'horns' ? .51 : .32,.14).rotation.z = -sign*.43
    }
    if (trait === 'wings') {
      mesh(monster,crystal,body,sign*.64,1.14,-.27,.62,.77,.13).rotation.z = -sign*.48
    }
    if (trait === 'spikes') {
      mesh(monster,taper,energy,.24+sign*.18,1.34,-.05,.14,.42,.14).rotation.z = -sign*.6
    }
  }
  if (trait === 'crest') mesh(monster,crystal,energy,-.20,1.58,.04,.17,.37,.19)
  mesh(monster,crystal,energy,.16,.67,.46,.21,.31,.13,true)
  return monster
}
function dispose(group) {
  group.traverse(child => child.material?.dispose())
}
export function createCombat(host,fps,getSettings) {
  let renderer, scene, camera, knight, sword, poseHug, poseStrike, poseThrow, monster, floor, gem, nugget
  let beanPanda, beanBody
  let studyCard, poseStudy
  let particles = [], monsterLight, hugEffect
  let swap, portalRing
  let group = 0, active = true, initialized = false, available = true, view = 0, start = 0, move = 'idle', attack
  let resting = '', frames = 0, lastSample = performance.now(), planned
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const canvas = host.querySelector('canvas')
  const target = new T.Vector3()
  const contact = new T.Vector3()
  const throwOrigin = new T.Vector3()
  // The midpoint of the monster's left cheek lies on the head mesh.
  const cheek = new T.Vector3(-.27-.54*.85065,1.09,.06)
  function fallback() {
    available = false
    host.classList.add('flat')
    fps.textContent = '2D'
  }
  function finishSwap() {
    if (!swap) return
    scene.remove(swap.outgoing)
    dispose(swap.outgoing)
    portalRing.visible = false
    swap = null
  }
  function paintSwap(now) {
    const progress = Math.max(0,(now-swap.startedAt)/MONSTER_SWAP_MS)
    if (progress >= 1) {
      finishSwap()
      return
    }
    const exit = T.MathUtils.smoothstep(progress,0,.46)
    const arrive = T.MathUtils.smoothstep(progress,.28,1)
    swap.outgoing.position.set(swap.x+exit*.56,swap.y+exit*.16,swap.z-exit*.55)
    swap.outgoing.scale.setScalar(swap.scale*(1-exit))
    // Emerge behind the portal and step into the normal battle position.
    monster.position.x += (1-arrive)*.60
    monster.position.z -= (1-arrive)*.52
    monster.scale.multiplyScalar(arrive)
    portalRing.visible = true
    portalRing.scale.setScalar(.50+Math.sin(Math.PI*progress)*.60)
    portalRing.material.opacity = Math.sin(Math.PI*progress)*.64
  }
  function resize() {
    if (!available || !renderer) return
    const {width,height} = host.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width,height,false)
    camera.aspect = width / height
    // Keep both pandas and the monster in view as the arena grows taller.
    const horizontalHalfFov = T.MathUtils.degToRad(26)
    camera.fov = Math.max(22,2*T.MathUtils.radToDeg(Math.atan(Math.tan(horizontalHalfFov)/camera.aspect)))
    camera.updateProjectionMatrix()
  }
  function init() {
    if (initialized) return
    initialized = true
    try {
      renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.4))
      scene = new T.Scene()
      camera = new T.PerspectiveCamera(22,4,.1,40)
      camera.position.set(...views[0])
      scene.add(new T.HemisphereLight(0xd4e5ff,0x30315b,2.6))
      const key = new T.DirectionalLight(0xe1edff,3)
      key.position.set(-2,5,3)
      scene.add(key)
      monsterLight = new T.PointLight(0xc4f77a,8,6)
      monsterLight.position.set(2,1.5,1)
      scene.add(monsterLight)
      floor = mesh(scene,box,0x242840,0,-.085,0,17,.13,6)
      const grid = new T.GridHelper(16,32,0x596182,0x39405e)
      grid.position.y = -.013
      grid.position.z = -4
      scene.add(grid)
      for (let i = -5; i <= 5; i++) {
        const pillar = mesh(scene,box,0x262c46,i*1.15,1,-2.5,.32,1.4+(i*i%4)*.28,.30)
        mesh(scene,crystal,0x6974b4,pillar.position.x,pillar.scale.y/2 + .95,-2.5,.16,.47,.18)
      }
      ;({knight,sword,poseHug,poseStrike,poseThrow,poseStudy} = createPandaKnight(scene))
      ;({panda:beanPanda,body:beanBody} = createBeanPanda())
      beanPanda.scale.setScalar(.65)
      scene.add(beanPanda)
      monster = monsterModel(group)
      scene.add(monster)
      portalRing = mesh(scene,portal,0xffffff,2.55,.024,.02,1,1,1,true)
      portalRing.rotation.x = -Math.PI/2
      portalRing.material.transparent = true
      portalRing.material.depthWrite = false
      portalRing.visible = false
      for (let i = 0; i < 16; i++) particles.push(mesh(scene,crystal,0xffd575,0,0,0,.045,.045,.045,true))
      gem = mesh(scene,crystal,0x7ddfff,0,1,0,.23,.32,.23,true)
      canvas.addEventListener('webglcontextlost',event => { event.preventDefault(); fallback() })
      canvas.addEventListener('webglcontextrestored',() => {
        available = true
        host.classList.toggle('flat',!getSettings().arena)
        resize()
      })
      new ResizeObserver(resize).observe(host)
      resize()
    } catch { fallback() }
  }
  function paint(now) {
    if (!active || document.hidden || !getSettings().arena || !available) return
    init()
    if (!available) return
    const elapsed = (now - start) / 1000
    if (move.startsWith('study-')) {
      paintStudy(now,Math.max(0,elapsed))
      draw(now)
      return
    }
    if (studyCard) studyCard.visible = false
    sword.visible = monster.visible = true
    const phase = Math.min(1,Math.max(0,elapsed / .55))
    const swing = reduced ? 0 : Math.sin(phase*Math.PI)
    const hit = ['attack','critical','capture','conquest','victory'].includes(move)
    const teamAttack = hit && Boolean(attack) && !reduced
    const throwing = hit && attack === 'nugget'
    const contactTime = throwing ? nuggetImpact : .30
    const releaseTime = throwing ? contactTime+.06 : .43
    const slideImpact = throwing ? releaseTime : .42
    const recoilPeak = releaseTime+.10
    const lunge = hit && !throwing && !reduced
      ? T.MathUtils.smoothstep(elapsed,0,contactTime) * (1 - T.MathUtils.smoothstep(elapsed,releaseTime,.77))
      : 0
    const recoil = hit && !reduced
      ? T.MathUtils.smoothstep(elapsed,releaseTime,recoilPeak) * (1 - T.MathUtils.smoothstep(elapsed,recoilPeak,releaseTime+.38))
      : 0
    const counter = ['counter','defeat'].includes(move)
    const hugging = move === 'hug' || move === 'hug-victory'
    const hug = hugging && !reduced
      ? T.MathUtils.smoothstep(elapsed,0,hugContact) * (1 - T.MathUtils.smoothstep(elapsed,hugRelease,hugEnd))
      : 0
    const ready = move === 'idle' && !reduced
    const sway = ready ? Math.sin(now / 290) : 0
    const bounce = ready ? (1 - Math.cos(now / 290)) * .045 : 0
    knight.position.set(-3.02 + lunge*3.46 + (counter ? -swing*.37 : sway*.07) + hug*4.07,bounce,-.5*(1-hug))
    const drift = reduced ? 0 : Math.sin(now/360)*.10
    monster.position.set(2.5 + recoil*.27 - (counter ? swing*1.85 : 0) - hug*.57,.09+drift,0)
    const opponentHeading = Math.atan2(monster.position.x - knight.position.x,monster.position.z - knight.position.z)
    // The arena cameras sit on +Z. Open toward them between strikes.
    const cameraTurn = Math.PI / 9 * (1 - lunge - hug)
    knight.rotation.y = opponentHeading - cameraTurn
    const fall = reduced ? .7 : Math.min(1,elapsed*1.7)*1.44
    knight.rotation.x = resting === 'defeat' ? -fall : counter ? -swing*.21 : lunge*.09 + sway*.035 + hug*.15
    knight.rotation.z = sway*.035
    sword.rotation.set((resting === 'victory' ? -.2 : .34 + sway*.11) - hug*.66,-.72,.25)
    poseHug(hug)
    const victoryElapsed = Math.max(0,elapsed-(hugging ? hugRelease : releaseTime))
    monster.scale.setScalar(resting === 'victory' ? Math.max(.015,1-victoryElapsed*1.5) :
      move === 'conquest' ? 1 - recoil*.72 : 1)
    monster.rotation.z = hit ? -recoil*.26 : swing*.18
    monster.rotation.y = -.20
    if (swap) paintSwap(now)
    const slide = teamAttack
      ? T.MathUtils.smoothstep(elapsed,slideImpact-.34,slideImpact) *
        (1-T.MathUtils.smoothstep(elapsed,slideImpact+.10,slideImpact+.58))
      : 0
    const brace = teamAttack
      ? T.MathUtils.smoothstep(elapsed,slideImpact-.10,slideImpact) *
        (1-T.MathUtils.smoothstep(elapsed,slideImpact+.06,slideImpact+.24))
      : 0
    beanPanda.position.set(T.MathUtils.lerp(-1.39,monster.position.x-1.28,slide),0,1.28-slide*.64)
    beanPanda.rotation.y = Math.atan2(monster.position.x-beanPanda.position.x,monster.position.z-beanPanda.position.z)
      - .49*(1-slide)
    beanBody.scale.set(1+brace*.08,1-brace*.15+sway*.012,1+brace*.035)
    if (hit && !reduced) {
      monster.localToWorld(contact.copy(cheek))
      if (lunge) poseStrike(lunge,contact)
    }
    const tossing = throwing && !reduced && elapsed >= 0 && elapsed < nuggetEnd
    if (tossing) {
      nugget ??= makeNugget(scene)
      const held = elapsed < nuggetLaunch
      const wind = T.MathUtils.smoothstep(elapsed,0,.14) * (1-T.MathUtils.smoothstep(elapsed,.14,nuggetLaunch))
      const reach = T.MathUtils.smoothstep(elapsed,.14,nuggetLaunch) * (1-T.MathUtils.smoothstep(elapsed,.32,.69))
      poseThrow(wind,reach,held,throwOrigin)
      nugget.rotation.set(.22,elapsed*8,elapsed*13)
      if (elapsed < contactTime) {
        const flight = Math.max(0,(elapsed-nuggetLaunch)/(contactTime-nuggetLaunch))
        nugget.position.lerpVectors(throwOrigin,contact,flight)
        nugget.position.x -= .15*flight
        nugget.position.z += .28*Math.sin(Math.PI*flight)+.10*flight
        nugget.position.y += .68*Math.sin(Math.PI*flight)
        nugget.scale.setScalar(held ? T.MathUtils.lerp(.62,1,wind+reach) : 1)
      } else {
        const bounce = (elapsed-contactTime)/(nuggetEnd-contactTime)
        nugget.position.set(contact.x-.15-bounce*.80,contact.y+bounce*(.67-bounce),contact.z+.10+bounce*.48)
        nugget.scale.setScalar(1-T.MathUtils.smoothstep(bounce,.42,1))
      }
    }
    if (nugget) nugget.visible = tossing
    gem.visible = (move === 'crystal' || (['capture','conquest'].includes(move) && elapsed >= contactTime)) && elapsed < .95
    gem.position.y = .6 + (reduced ? 0 : elapsed)
    gem.position.x = move === 'crystal' ? 0 : 2.35
    gem.material.color.setHex(move === 'conquest' ? 0xffd276 : 0x7ddfff)
    gem.rotation.y = reduced ? 0 : elapsed*5
    const touching = hugging && elapsed >= hugContact && elapsed < hugRelease
    const transferring = touching && !reduced
    if (touching) {
      hugEffect ??= makeHugEffect(scene)
      const lift = reduced ? 1 : T.MathUtils.smoothstep(elapsed,hugContact,hugContact+.16)
      const headroom = T.MathUtils.smoothstep(camera.aspect,1.9,3.2)*.30
      hugEffect.position.set((knight.position.x+monster.position.x)/2,2.02+lift*.22-headroom,.34+headroom*1.6)
      hugEffect.scale.setScalar(.72+.28*lift+headroom*.60)
      hugEffect.rotation.set(-.12,-.27+(1-lift)*.24,.08)
    }
    if (hugEffect) hugEffect.visible = touching
    particles.forEach((p,index) => {
      const angle = index * 2.39996
      if (teamAttack && index >= 10) {
        const age = elapsed-slideImpact
        p.visible = age >= 0 && age < .28
        if (p.visible) {
          const radius = age*2.2
          p.position.set(monster.position.x-.49+Math.cos(angle)*radius,.38+Math.sin(angle)*radius*.55,
            .45+Math.cos(angle)*radius*.55)
          p.material.color.setHex(0xffd681)
        }
        return
      }
      const effectTime = elapsed - (hit ? contactTime : .19)
      p.visible = transferring || (!reduced && (hit || counter || gem.visible) && effectTime >= 0 &&
        elapsed < (throwing ? nuggetEnd : .72))
      if (transferring) {
        const travel = T.MathUtils.clamp((elapsed-hugContact)*3.2 - (index%5)*.12,0,1)
        const x = T.MathUtils.lerp(monster.position.x,knight.position.x,travel)
        p.position.set(x,1.12+Math.sin(angle)*.24+Math.sin(travel*Math.PI)*.25,.35+Math.cos(angle)*.23)
        p.material.color.setHex(0x91ffc2)
      } else if (p.visible) {
        const radius = effectTime*2.8
        const impact = hit ? contact.x : gem.visible ? gem.position.x : -2
        p.position.set(impact + Math.cos(angle)*radius,(hit ? contact.y : .9)+Math.sin(angle)*radius,
          (hit ? contact.z : 0)+(index%4)*.11)
        p.material.color.setHex(throwing ? 0xffbb56 : move === 'critical' ? 0xffc941 : gem.visible ? 0x7ddfff : counter ? 0xff724f : 0xdbefff)
      }
    })
    target.set(...views[getSettings().camera && !reduced ? view : 0])
    target.x += (getSettings().camera && elapsed < .47 ? swing*Math.sin(now/14)*.12 : 0)
    camera.position.lerp(target,.055)
    camera.lookAt(0,.79,0)
    draw(now)
  }
  function paintStudy(now,time) {
    finishSwap()
    monster.visible = sword.visible = gem.visible = false
    if (hugEffect) hugEffect.visible = false
    if (nugget) nugget.visible = false
    particles.forEach(part => { part.visible = false })
    studyCard ??= makeStudyCard(scene)

    const pulse = reduced ? 0 : T.MathUtils.smoothstep(time,0,.14) *
      (1-T.MathUtils.smoothstep(time,.17,.37))
    const flipping = move === 'study-flip'
    const nudge = move === 'study-again' ? pulse : 0
    const bump = move === 'study-bump' ? pulse : 0
    const done = move === 'study-done'
    const snack = done ? (reduced ? .65 : T.MathUtils.smoothstep(time,.06,.48)) : 0
    knight.position.set(-1.53+bump*.79+snack*.27,-bump*.22,.12)
    knight.rotation.set(bump*.33,.38+bump*.67,0)
    poseHug(0)
    beanPanda.position.set(1.22-nudge*.63-bump*.46-snack*.20,0,.48)
    beanPanda.rotation.y = -.44-nudge*.45-bump*.28
    beanBody.scale.set(1,1+(reduced ? 0 : Math.sin(now/330)*.013)+nudge*.05,1)
    poseStudy(Math.max(bump,pulse*Number(flipping)*.48,snack*.54),
      beanPanda.localToWorld(contact.set(-.94,.27,.36)))

    studyCard.visible = !done && bump < .15
    studyCard.position.set(.09-nudge*.44,.94+.32*pulse*Number(flipping),.64)
    studyCard.rotation.set(.03,flipping && !reduced ? Math.PI*T.MathUtils.smoothstep(time,0,.28) : .09,
      -.09+nudge*.30)
    if (done) {
      nugget ??= makeNugget(scene)
      nugget.visible = true
      nugget.position.set(.14,.23+snack*.25,.63)
      nugget.scale.setScalar(.7+snack*.38)
      nugget.rotation.set(.18,.52,.10)
    }
    camera.position.lerp(target.set(0,2.45,7.6),.10)
    camera.lookAt(0,.88,0)
  }
  function draw(now) {
    try { renderer.render(scene,camera) } catch { fallback(); return }
    frames++
    if (now - lastSample >= 1000) {
      fps.textContent = Math.round(frames*1000/(now-lastSample))+' FPS'
      lastSample = now
      frames = 0
    }
  }
  function loop(now) { paint(now); planned = requestAnimationFrame(loop) }
  planned = requestAnimationFrame(loop)
  function refresh() {
    host.classList.toggle('flat',!available || !getSettings().arena)
    if (!getSettings().arena) fps.textContent = '2D'
    resize()
  }
  return {
    refresh,
    group(id,startedAt) {
      const index = Math.max(0,collections.findIndex(c => c.id === id))
      host.style.setProperty('--enemy', '#'+palettes[index][1].toString(16))
      host.dataset.group = id
      if (index !== group && monster) {
        finishSwap()
        if (!reduced && available && getSettings().arena && startedAt !== undefined) {
          const {x,y,z} = monster.position
          swap = {outgoing:monster,startedAt,x,y,z,scale:monster.scale.x}
          portalRing.material.color.setHex(palettes[index][1])
        } else {
          scene.remove(monster)
          dispose(monster)
        }
        monster = monsterModel(index)
        scene.add(monster)
        floor.material.color.setHex(palettes[index][0]).multiplyScalar(.33)
        monsterLight.color.setHex(palettes[index][1])
      }
      group = index
    },
    active(value) { active = value },
    play(name,startedAt,attackStyle) {
      move = name
      start = startedAt
      attack = attackStyle
      if (name === 'defeat' || name === 'victory') resting = name
      if (name === 'hug-victory') resting = 'victory'
      if (name === 'idle' || name === 'revive') resting = ''
      if (name !== 'idle') {
        finishSwap()
        view = (view + 1) % views.length
      }
    },
    destroy() {
      cancelAnimationFrame(planned)
      finishSwap()
      if (hugEffect) {
        const [letters,...accents] = hugEffect.children
        letters.geometry.dispose()
        letters.material.forEach(material => material.dispose())
        accents.forEach(accent => accent.material.dispose())
      }
      if (nugget) dispose(nugget)
      if (studyCard) dispose(studyCard)
      if (beanPanda) {
        const geometries = new Set()
        beanPanda.traverse(part => { if (part.geometry) geometries.add(part.geometry) })
        geometries.forEach(geometry => geometry.dispose())
        dispose(beanPanda)
      }
      portalRing?.material.dispose()
      renderer?.dispose()
    },
  }
}
