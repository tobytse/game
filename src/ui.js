import './style.css'
import {byId,collections,concepts} from './questions.js'
import {answer,completion,focusedConcepts,mistakes,monsterHP,newGame,nextQuestion,progress,revive,totals} from './learning-engine.js'
import {exportBackup,load,parseBackup,save} from './storage.js'
import {answerComparison,studyFeedback} from './study-points.js'
import {createAudio} from './audio.js'
import {createTimer} from './timer.js'
import {HUG_APPROACH_MS,HUG_HOLD_MS,MONSTER_SWAP_MS} from './arena-motion.js'
import wildCounterstrike from './assets/wild-counterstrike.webp'
import {createFlashUI} from './flash-ui.js'
import {flashPool} from './flashcards.js'

const $ = selector => document.querySelector(selector)
const stage = $('#stage')
const flashControls = $('#flash-controls')
const drawer = $('#drawer')
const drawerContent = $('#drawer-content')
const arena = $('#arena')
const musicToggle = $('#music-toggle')
const game = $('#game')
const battle = arena.parentElement
const ledger = arena.nextElementSibling
const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char])
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const tripleStrikeArt = new Image()
tripleStrikeArt.className = 'counterstrike-art'
tripleStrikeArt.alt = ''
tripleStrikeArt.src = wildCounterstrike
let state = load()
let phase = state.pending ? 'paused' : 'welcome'
let section = 'settings'
let question = state.pending?.question
let feedback
let crystalIndex = null
let group = question && byId.get(question.id)?.group || focusedConcepts(state)[0]?.group || collections[0].id
let warning = 3
let burstTimeout
let timerFrame
let soundtrack
let toastTimeout
let uiGeneration = 0
const audio = createAudio(() => state.settings)
const timer = createTimer(() => submit(null,'timeout'))
let combat
let arenaMoveStart = performance.now()
let hugTimeout
let monsterSwapTimeout
let nextAttack = 'blade'
const flashUI = createFlashUI({
  stage,controls:flashControls,getFlash:() => state.flash,escape,store,animate,
  challenge:() => switchMode('challenge'),
  chooseCards:() => openDrawer('flash-focus'),
})
if (state.pending) timer.reset(state.pending.ms)

// Give the arena the height left after the current controls have been laid out.
let arenaFrame
function resizeArena() {
  if (state.playMode === 'flash') return
  const frame = arena.getBoundingClientRect()
  const gameBottom = game.getBoundingClientRect().bottom
  const sideBySide = getComputedStyle(game).display === 'grid'
  const bottom = sideBySide
    ? gameBottom + ledger.getBoundingClientRect().bottom - battle.getBoundingClientRect().bottom
    : gameBottom
  const viewport = window.visualViewport
  const height = viewport?.scale === 1 ? viewport.height : window.innerHeight
  const bottomPadding = parseFloat(getComputedStyle(document.body).paddingBottom)
  const room = height - (bottom + window.scrollY) - bottomPadding + frame.height
  const desired = Math.max(50,Math.floor(Math.min(room,frame.width*.65,240)))
  const value = desired + 'px'
  if (arena.style.getPropertyValue('--arena-height') !== value) arena.style.setProperty('--arena-height',value)
}
function queueArenaResize() {
  if (arenaFrame) return
  arenaFrame = requestAnimationFrame(() => {
    arenaFrame = undefined
    resizeArena()
  })
}
new ResizeObserver(queueArenaResize).observe(game)
window.addEventListener('resize',queueArenaResize)
window.visualViewport?.addEventListener('resize',queueArenaResize)

arena.classList.add('flat')
import('./combat.js').then(({createCombat}) => {
  combat = createCombat(arena,$('#fps'),() => state.settings)
  combat.group(group)
  combat.refresh()
  combat.play(arena.dataset.move || 'idle',arenaMoveStart,arena.dataset.attack)
  combat.active(!drawer.open)
}).catch(() => { $('#fps').textContent = '2D' })

const collectionName = id => collections.find(c => c.id === id)?.name
function notify(message) {
  const node = $('#notice')
  node.textContent = message
  node.hidden = false
  clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => { node.hidden = true },4400)
}
function store() {
  if (!save(state)) notify('Progress could not be saved on this device. Export a backup in Settings.')
}
function setGroup(id) {
  if (!id || id === group) return
  group = id
  clearMonsterSwap()
  if (!reducedMotion.matches) {
    void arena.offsetWidth
    arena.dataset.monsterSwap = ''
    monsterSwapTimeout = setTimeout(clearMonsterSwap,MONSTER_SWAP_MS)
  }
  combat?.group(id,performance.now())
}
function clearMonsterSwap() {
  clearTimeout(monsterSwapTimeout)
  delete arena.dataset.monsterSwap
}
function animate(move,attack) {
  if (move !== 'idle') clearMonsterSwap()
  clearTimeout(hugTimeout)
  delete arena.dataset.hugContact
  arena.dataset.move = ''
  void arena.offsetWidth
  arenaMoveStart = performance.now()
  arena.dataset.move = move
  if (attack) arena.dataset.attack = attack
  else delete arena.dataset.attack
  if (['defeat','victory'].includes(move)) arena.dataset.resting = move
  if (move === 'hug-victory') arena.dataset.resting = 'victory'
  if (['idle','revive'].includes(move)) arena.dataset.resting = ''
  combat?.play(move,arenaMoveStart,attack)
  if (move === 'hug' || move === 'hug-victory') {
    hugTimeout = setTimeout(() => {
      arena.dataset.hugContact = ''
      if (!drawer.open && !document.hidden && phase !== 'paused') audio.cue('hug')
      hugTimeout = setTimeout(() => { delete arena.dataset.hugContact },HUG_HOLD_MS)
    },HUG_APPROACH_MS)
  }
}
function bar(id,value) {
  $(id).style.transform = `scaleX(${Math.max(0,value) / 100})`
}
function updateMusicToggle() {
  musicToggle.setAttribute('aria-pressed',String(state.settings.music))
  musicToggle.title = state.settings.music ? 'Turn background music off' : 'Turn background music on'
}
function hud() {
  const counts = progress(state)
  for (const key of ['hunting','captured','conquered']) $('#'+key).textContent = counts[key]
  const t = totals(state)
  $('#correct').textContent = '✓ ' + t.correct
  $('#incorrect').textContent = '× ' + t.incorrect
  $('#xp').textContent = state.xp
  $('#combo').textContent = '×' + state.combo
  $('#knight-hp').textContent = state.hp + ' HP'
  const enemyHP = monsterHP(state,group)
  $('#enemy-hp').textContent = enemyHP + ' HP'
  $('#enemy-name').textContent = collectionName(group)
  bar('#knight-bar',state.hp)
  bar('#enemy-bar',enemyHP)
  updateMusicToggle()
  $('#settings').disabled = phase === 'burst'
}
function mood(ms = Infinity) {
  if (state.playMode === 'flash') {
    audio.setMood('revision')
    soundtrack = 'revision'
    return
  }
  const mode = !state.hp ? 'defeat' : phase === 'victory' || feedback?.result.boss && phase === 'feedback' ? 'victory' :
    phase === 'question' && ms <= 2000 ? 'countdown' : question?.mode === 'revision' ? 'revision' :
    state.hp < 40 ? 'danger' : state.combo >= 3 ? 'combo' : 'normal'
  if (mode !== soundtrack) {
    audio.setMood(mode)
    soundtrack = mode
  }
}
function timed() {
  return state.settings.timer && question?.mode !== 'revision'
}
function snapshotClock() {
  const ms = timer.pause()
  if (state.pending) state.pending.ms = Math.ceil(ms)
  cancelAnimationFrame(timerFrame)
  return ms
}
function renderClock(ms) {
  const clock = stage.querySelector('.timer')
  if (clock) {
    clock.dataset.zone = ms <= 1000 ? 'danger' : ms <= 2000 ? 'warning' : 'safe'
    clock.querySelector('output').textContent = (ms / 1000).toFixed(1)
    clock.querySelector('i').style.transform = `scaleX(${ms / 5000})`
  }
  mood(ms)
}
function tick() {
  if (phase !== 'question' || drawer.open || document.hidden || !timed()) return
  const ms = timer.tick()
  if (phase !== 'question') return
  const nextWarning = ms <= 1000 ? 1 : ms <= 2000 ? 2 : 3
  if (nextWarning < warning) audio.cue(nextWarning === 1 ? 'warning1' : 'warning2')
  warning = nextWarning
  renderClock(ms)
  timerFrame = requestAnimationFrame(tick)
}
function startClock() {
  cancelAnimationFrame(timerFrame)
  if (!timed() || phase !== 'question' || drawer.open || document.hidden) return
  if (state.pending?.ms === 0) { submit(null,'timeout'); return }
  timer.resume()
  tick()
}

function callout(icon,kicker,title,copy,button,id) {
  return `<div class="callout"><div class="stamp" aria-hidden="true">${icon}</div>
    <p class="kicker">${kicker}</p><h2>${title}</h2><p>${copy}</p>
    <button class="primary" id="${id}">${button}</button></div>`
}
function displayQuestion() {
  const q = question
  const concept = byId.get(q.id)
  const kicker = q.mode === 'escape' ? 'Escape Challenge' : q.mode === 'revision' ? 'Neutral Revision' :
    escape(collectionName(concept.group)) + ' · ' + state.records[q.id].hits + '/2 hits'
  const clock = timed() ? '<div class="timer"><div class="meter"><i></i></div><output aria-label="Seconds remaining">5.0</output></div>' : ''
  const appleTouch = /iPhone|iPad|iPod/.test(navigator.userAgent)
  const haptics = appleTouch && state.settings.haptics
  const longest = Math.max(...q.choices.map(option => option.text.length))
  const density = longest <= 22 ? 'short' : longest <= 36 ? 'medium' : 'long'
  const answers = q.choices.map((option,i) => {
    const letter = String.fromCharCode(65+i)
    const body = `<span class="answer-key" aria-hidden="true">${letter}</span><span class="answer-text">${escape(option.text)}</span>`
    return haptics ? `<label class="answer">${body}<input type="checkbox" switch class="haptic" data-answer="${i}" aria-label="${escape(option.text)}"></label>` :
      `<button class="answer" data-answer="${i}">${body}</button>`
  }).join('')
  stage.innerHTML = `${clock}<p class="kicker">${kicker}</p><h2>${escape(q.prompt)}</h2>
    <div class="answers ${density}">${answers}</div><button class="unknown" id="unknown">I don’t know</button>`
  if (timed()) renderClock(state.pending?.ms ?? 5000)
}
function displayFeedback() {
  const {q,option,result} = feedback
  const correct = q.choices.find(choice => choice.correct)
  const study = studyFeedback(q,correct.text)
  const outcome = {correct:'Correct',incorrect:'Incorrect',unknown:'I don’t know',timeout:'Time expired'}[result.outcome]
  const earned = [
    result.earned ? `+${result.earned} XP` : '',
    result.healed ? `Recovery Hug · Panda +${result.healed} HP · Enemy −${result.healed} HP` : '',
    result.captured ? 'Monster captured' : '',
    result.conquered ? 'Concept conquered' : '',
    result.escaped ? 'Monster escaped' : '',
    result.boss ? 'Collection boss defeated · HP restored' : '',
  ].filter(Boolean).join(' · ')
  const comparison = option && !result.correct ? answerComparison(option) : ''
  stage.innerHTML = `<div class="feedback">
    ${result.defeat ? '<p class="kicker failure">Game Over</p>' : ''}
    <p class="kicker ${result.correct ? 'success' : 'failure'}">${outcome}</p>
    <h2>${escape(correct.text)}</h2>${earned ? `<p class="extra">${earned}</p>` : ''}
    ${study?.takeaway ? `<p class="feedback-detail">${escape(study.takeaway)}</p>` : ''}
    ${option && !result.correct ? `<p class="feedback-choice"><strong>You chose ${escape(option.text)}</strong>${comparison ? `<span>${escape(comparison)}</span>` : ''}</p>` : ''}
    ${study?.points.length ? `<section class="feedback-points" aria-labelledby="key-points">
      <h3 id="key-points">Key points</h3>
      <ul>${study.points.map(point => `<li>${escape(point)}</li>`).join('')}</ul>
      <p class="feedback-source">${escape(study.source)}</p>
    </section>` : ''}
    ${study?.note ? `<details class="study-note"><summary>Your study note</summary><p>${escape(study.note)}</p></details>` : ''}
  </div><div class="action-row">
    ${state.settings.distractors && q.choices.length > 1 ? '<button class="secondary" id="review">Review Distractors</button>' : ''}
    <button class="primary" id="${result.defeat ? 'revive' : 'next'}">${result.defeat ? 'Revive &amp; Retry' : 'Next'}</button>
  </div>`
}

function displayCrystals() {
  const {q} = feedback
  const wrong = q.choices.filter(choice => !choice.correct)
  const option = wrong[crystalIndex]
  if (option) {
    const c = byId.get(option.id)
    stage.innerHTML = `<div class="feedback"><p class="kicker">◆ Memory Crystal</p>
      <h2>${escape(option.text)}</h2><p>${escape(c ? c.name+' — '+c.definition : option.explanation)}</p>
      ${c?.note ? `<p>${escape(c.note)}</p>` : ''}</div>
      <button class="primary" id="all-crystals">Back to Crystals</button>`
    return
  }
  stage.innerHTML = `<p class="kicker">Review Distractors</p><h2>Memory Crystals</h2><div class="crystals">${wrong.map((choice,i) =>
    `<button class="secondary crystal-button" data-crystal="${i}">${feedback.collected.has(i) ? '✓' : '◆'} &nbsp; ${escape(choice.text)}</button>`).join('')}</div>
    <button class="primary" id="return-feedback">Back to Explanation</button>`
}
function render() {
  const flash = state.playMode === 'flash'
  game.dataset.mode = state.playMode
  document.body.classList.toggle('flash-mode',flash)
  flashControls.hidden = !flash
  hud()
  if (flash) {
    flashUI.render()
    return
  }
  if (phase === 'burst') return
  switch (phase) {
    case 'question': displayQuestion(); break
    case 'feedback': displayFeedback(); break
    case 'crystals': displayCrystals(); break
    case 'paused': stage.innerHTML = callout('Ⅱ','Battle suspended','Paused','Resume when you’re ready.','Resume Battle','resume'); break
    case 'victory': stage.innerHTML = callout('✦','Victory',completion(state) ?? 'Focus Conquered',
      'Review your conquered concepts or choose a new focus.','Campaign Map','open-map'); break
    case 'defeat': stage.innerHTML = callout('♜','Defeat','GAME OVER','Your learning progress is saved. Revive with 100 HP.','Revive &amp; Retry','revive'); break
    case 'focus': stage.innerHTML = callout('◆','Focus Collection','Choose your focus','Select a collection or an item to start a battle.','Choose Focus','open-focus'); break
    default: stage.innerHTML = callout('♜','Challenge Mode','Start Battle',`Review ${concepts.length} concepts from your study notes.`,'Start Battle','start') +
      '<div class="start-mode"><button class="secondary" id="open-flash">Flash Card Mode</button></div>'
  }
  resizeArena()
}
function switchMode(mode) {
  if (mode === state.playMode) return
  pause()
  state.playMode = mode
  if (mode === 'flash') {
    animate('study-ready')
    unlockForPlay()
  } else animate(!state.hp ? 'defeat' : phase === 'victory' ? 'victory' : 'idle')
  mood()
  render()
  store()
  window.scrollTo(0,0)
}
function showPhase(value) {
  phase = value
  mood()
  render()
}
function enterRound() {
  state.pending = null
  feedback = null
  question = null
  if (!state.hp) {
    animate('defeat')
    showPhase('defeat')
  } else if (!state.selected.length && !state.selectedItems.length) showPhase('focus')
  else if (completion(state)) {
    animate('victory')
    showPhase('victory')
  } else {
    question = nextQuestion(state)
    if (!question) return
    setGroup(byId.get(question.id)?.group)
    animate('idle')
    if (question.mode === 'escape') audio.cue('escape')
    warning = 3
    timer.reset()
    state.pending = {question,ms:5000}
    showPhase('question')
    startClock()
  }
  store()
}
function pause() {
  if (phase === 'question') {
    snapshotClock()
    showPhase('paused')
    store()
  } else if (['feedback','crystals'].includes(phase)) {
    stage.dataset.returnPhase = phase
    showPhase('paused')
  } else if (phase === 'burst') endBurst()
  audio.stop()
}
function resume() {
  const back = stage.dataset.returnPhase
  delete stage.dataset.returnPhase
  if (back && feedback) showPhase(back)
  else if (question && state.pending) {
    showPhase('question')
    startClock()
  } else enterRound()
}
function endBurst() {
  clearTimeout(burstTimeout)
  $('#cinematic').hidden = true
  stage.inert = false
  if (phase === 'burst') showPhase('feedback')
}
function cinematic(combo) {
  const tier = combo === 3 ? 3 : combo === 6 ? 6 : 9
  const durationScale = tier === 3 ? .5 : 1
  const titles = {3:'Triple Strike',6:'Thunder Slash',9:'Ultimate Burst'}
  const panel = $('#cinematic')
  const particles = reducedMotion.matches ? '' : Array.from({length:tier*4+6},(_,i) =>
    `<i class="particle" style="--angle:${Math.round(i*137.508)}deg;--radius:-${40+i%9*14}px"></i>`).join('')
  const rings = Array.from({length:tier/3},(_,i) => `<i class="ring" style="--delay:${i*.12}s"></i>`).join('')
  panel.dataset.tier = tier
  panel.style.setProperty('--burst-scale',String(durationScale))
  const bolt = tier === 3 ? '' : '<div class="bolt">ϟ</div>'
  panel.innerHTML = `<i class="slash"></i>${rings}${particles}${bolt}<p>COMBO ×${combo}</p><h2>${titles[tier]}</h2><p>DOUBLE XP</p>`
  if (tier === 3) panel.prepend(tripleStrikeArt)
  stage.inert = true
  showPhase('burst')
  panel.hidden = false
  audio.cue(tier === 9 ? 'burstUltimate' : 'burst'+tier)
  burstTimeout = setTimeout(endBurst,1500*durationScale)
}
function submit(index,kind) {
  if (phase !== 'question' || drawer.open || document.hidden || !state.pending) return
  const option = question.choices[index]
  if (!kind && !option) return
  if (kind !== 'timeout' && timed() && timer.tick() === 0 && phase !== 'question') return
  snapshotClock()
  state.pending = null
  const outcome = kind ?? (option.correct ? 'correct' : 'incorrect')
  const result = answer(state,question,outcome)
  feedback = {q:question,option,result,collected:new Set()}
  store()
  if (question.mode === 'revision') audio.cue(result.correct ? 'correct' : 'incorrect')
  else if (result.healed) {
    animate(result.boss ? 'hug-victory' : 'hug')
  } else if (result.correct) {
    animate(result.boss ? 'victory' : result.conquered ? 'conquest' : result.captured ? 'capture' : result.critical ? 'critical' : 'attack',nextAttack)
    nextAttack = nextAttack === 'blade' ? 'nugget' : 'blade'
    audio.cue(result.boss ? 'boss' : result.conquered ? 'conquered' : result.captured ? 'captured' : result.critical ? 'critical' : 'correct')
  } else {
    animate(result.defeat ? 'defeat' : 'counter')
    audio.cue(outcome === 'timeout' ? 'timeout' : 'incorrect')
    const generation = uiGeneration
    setTimeout(() => { if (generation === uiGeneration && !drawer.open && !document.hidden && phase === 'feedback') audio.cue(result.defeat ? 'defeat' : 'counter') },165)
  }
  if (result.burst && state.settings.bursts) cinematic(result.burst)
  else showPhase('feedback')
}

const sections = {
 settings:'Settings', focus:'Focus Collection', 'flash-focus':'Flash Card Focus', map:'Campaign Map', stats:'Statistics', history:'Historical Mistakes',
 hunting:'Hunting Collection', captured:'Captured Collection', conquered:'Conquered Collection',
}
const toggles = {
 timer:'Five-second timer', distractors:'Review distractors', bursts:'Full-panel combo effects',
 music:'Background music', dynamic:'Dynamic soundtrack', effects:'Sound effects',
 haptics:'Best-effort iPhone haptics',arena:'Compact 3D arena',camera:'Cinematic camera',
}
const toggle = name => `<label class="setting">${toggles[name]}<input type="checkbox" data-setting="${name}" ${state.settings[name] ? 'checked' : ''}></label>`
const volume = (name,label) => `<label class="setting">${label}<input type="range" min="0" max="1" step=".01" data-setting="${name}" value="${state.settings[name]}"></label>`
function showSettings() {
  drawerContent.innerHTML = `
  <p class="settings-version">Version <strong id="app-version">${escape(__APP_VERSION__)}</strong></p>
  <button class="secondary" id="switch-mode">${state.playMode === 'flash' ? 'Challenge Mode' : 'Flash Card Mode'}</button>
  <nav class="settings-links" aria-label="Progress screens">${Object.entries(sections).slice(1)
    .filter(([key]) => key !== (state.playMode === 'flash' ? 'focus' : 'flash-focus')).map(([key,label]) =>
    `<button class="secondary" data-section="${key}">${label}</button>`).join('')}</nav>
  <section class="settings-block"><h3>Battle</h3>
    ${['timer','distractors','bursts','haptics','arena','camera'].map(toggle).join('')}
    <label class="setting">Cooldown mode<select data-setting="cooldown">
      ${[['weakness','Weakness Revision'],['bonus','Study Notes Review']].map(([id,label]) =>
        `<option value="${id}" ${state.settings.cooldown === id ? 'selected' : ''}>${label}</option>`).join('')}
    </select></label>
  </section>
  <section class="settings-block"><h3>Audio</h3>
    ${toggle('music')}${volume('musicVolume','Music volume')}${toggle('dynamic')}${toggle('effects')}${volume('effectsVolume','Effects volume')}
    <div class="action-row"><button class="secondary" id="preview-music">Preview Music</button>
      <button class="secondary" id="test-fx">Test FX</button><button class="secondary" id="reconnect">Reconnect Audio</button></div>
    <p class="drawer-info" id="audio-status" role="status">Soundtrack · ${audio.label()}</p>
  </section>
  <section class="settings-block"><h3>Progress backup</h3>
    <div class="action-row"><button class="secondary" id="export">Export JSON</button>
    <button class="secondary" id="import">Import JSON</button><button class="secondary" id="copy">Copy Progress Report</button>
    <button class="danger" id="reset">Reset Progress</button></div>
    <p class="drawer-info" id="backup-status" role="status">Progress is stored on this device.</p>
  </section>`
}
function battleCollectionLabel(c) {
  const p = progress(state,c.id)
  const percent = Math.floor(p.conquered/p.total*100)
  return `<strong>${c.name}<em>${percent}%</em></strong>
    <small>${p.total} total · ${p.hunting} Hunting · ${p.captured} Captured · ${p.conquered} Conquered</small>
    <progress max="${p.total}" value="${p.conquered}" aria-label="${c.name} completion"></progress>`
}
function displayMap(selectable,flash = false) {
  const total = progress(state)
  drawerContent.innerHTML = `${selectable ? `<div class="action-row"><button class="secondary" id="select-all">Select All</button>
    <button class="secondary" id="clear-selection">Clear Selection</button></div>
    <p class="drawer-info" id="focus-summary" role="status"></p>
    ${flash ? '<p class="drawer-info">Your selection is used for the next set.</p>' : ''}` :
    `<p class="drawer-info">${total.conquered} of ${total.total} concepts conquered · ${Math.round(total.conquered/total.total*100)}%</p>`}
    <ul class="focus-list">${collections.map(c => {
      const label = flash ? `<strong>${escape(c.name)}</strong><small>${c.total} cards</small>` : battleCollectionLabel(c)
      const text = `<span class="focus-text">${label}</span>`
      if (!selectable) return `<li class="focus-item">${text}</li>`
      const items = concepts.filter(item => item.group === c.id)
      return `<li class="focus-item">
        <label><input type="checkbox" data-focus="${c.id}" aria-label="Select all ${escape(c.name)} items">${text}</label>
        <details class="focus-details">
          <summary aria-label="Choose items in ${escape(c.name)}">Choose items <span data-focus-count></span></summary>
          <ul>${items.map(item => `<li><label><input type="checkbox" data-focus-item="${item.id}"><span>${escape(item.name)}</span></label></li>`).join('')}</ul>
        </details>
      </li>`
    }).join('')}</ul>`
  if (selectable) syncFocus()
}
function syncFocus() {
  const selected = focusSelection()
  $('#focus-summary').textContent = `${selected.size} of ${concepts.length} items selected`
  for (const row of drawerContent.querySelectorAll('.focus-item')) {
    const groupBox = row.querySelector('[data-focus]')
    const items = [...row.querySelectorAll('[data-focus-item]')]
    let count = 0
    for (const input of items) {
      input.checked = selected.has(input.dataset.focusItem)
      count += Number(input.checked)
    }
    groupBox.checked = count === items.length
    groupBox.indeterminate = count > 0 && count < items.length
    row.querySelector('[data-focus-count]').textContent = `${count}/${items.length} selected`
  }
}
function focusSelection() {
  const pool = section === 'flash-focus' ? flashPool(state.flash) : focusedConcepts(state)
  return new Set(pool.map(c => c.id))
}
function applyFocus(selection) {
  if (section === 'flash-focus') {
    state.flash.selection = selection.size === concepts.length ? null : [...selection]
    state.flash.seen = state.flash.seen.filter(id => selection.has(id))
    store()
  } else changedFocus(selection)
  syncFocus()
}
function statsItems() {
  const t = totals(state)
  const p = progress(state)
  const rounds = Object.values(state.revision).reduce((sum,n) => sum + n,0)
  return [
    ['Battle accuracy',t.accuracy+'%'],['Completed rounds',state.round],['Knight HP',state.hp],['XP',state.xp],
    ['Current combo',state.combo],['Best combo',state.bestCombo],['Special attacks',state.bursts],['Defeats',state.defeats],
    ['Correct',t.correct],['Incorrect',t.incorrect],['Unknown',t.unknown],['Timeouts',t.timeout],
    ['Campaign completion',`${p.conquered}/${p.total}`],['Collections completed',`${collections.filter(c => progress(state,c.id).conquered === c.total).length}/${collections.length}`],
    ['Neutral revision rounds',rounds],['Neutral revision accuracy',(rounds ? Math.round(state.revision.correct/rounds*100) : 0)+'%'],
    ['Revision correct',state.revision.correct],['Revision incorrect',state.revision.incorrect],['Revision unknown',state.revision.unknown],
  ]
}
function displayRecords(mode) {
  const matching = concepts.filter(c => mode === 'history' ? mistakes(state.records[c.id]) : state.records[c.id].state === mode)
  if (!matching.length) {
    drawerContent.innerHTML = '<p class="drawer-info">No concepts here yet.</p>'
    return
  }
  if (mode === 'history') matching.sort((a,b) => mistakes(state.records[b.id])-mistakes(state.records[a.id]))
  const renderList = entries => `<ul class="record-list">${entries.map(c => {
    const r = state.records[c.id]
    const stats = mode === 'history' ? `${r.incorrect} incorrect · ${r.unknown} unknown · ${r.timeout} timeouts` :
      mode === 'captured' ? `${Math.max(0,r.due-state.round)} rounds until escape` :
      mode === 'hunting' ? `${r.hits}/2 hits` : 'Conquered'
    const collection = mode === 'hunting' ? '' : escape(collectionName(c.group)) + ' · '
    return `<li><strong>${escape(c.name)}</strong><small>${collection}${stats}</small><small>${escape(c.definition)}${c.jurisdiction ? ' · '+escape(c.jurisdiction) : ''}</small></li>`
  }).join('')}</ul>`
  if (mode !== 'hunting') {
    drawerContent.innerHTML = renderList(matching)
    return
  }
  drawerContent.innerHTML = collections.map(({id,name}) => {
    const entries = matching.filter(c => c.group === id)
    if (!entries.length) return ''
    return `<section class="record-group" aria-labelledby="hunting-${id}">
      <header><h3 id="hunting-${id}">${escape(name)}</h3><span>${entries.length} left</span></header>
      ${renderList(entries)}
    </section>`
  }).join('')
}
function renderDrawer(value) {
  section = value
  $('#drawer-title').textContent = sections[value]
  $('#back').hidden = value === 'settings'
  $('#flash-focus-actions').hidden = value !== 'flash-focus'
  if (value === 'settings') showSettings()
  else if (value === 'focus' || value === 'map') displayMap(value === 'focus')
  else if (value === 'flash-focus') displayMap(true,true)
  else if (value === 'stats') drawerContent.innerHTML = `<ul class="stat-list">${statsItems().map(([label,value]) =>
    `<li><span>${label}</span><strong>${value}</strong></li>`).join('')}</ul>`
  else displayRecords(value)
  drawer.scrollTop = 0
}
function openDrawer(value = 'settings') {
  pause()
  renderDrawer(value)
  drawer.showModal()
  combat?.active(false)
  hud()
}
function changedFocus(selection) {
  const previous = focusedConcepts(state)
  if (previous.length === selection.size && previous.every(c => selection.has(c.id))) return
  const oldPhase = phase
  state.selected = collections.filter(group => concepts.every(c => c.group !== group.id || selection.has(c.id)))
    .map(group => group.id)
  const selected = concepts.filter(c => selection.has(c.id))
  state.selectedItems = selected.filter(c => !state.selected.includes(c.group)).map(c => c.id)
  question = null
  feedback = null
  delete stage.dataset.returnPhase
  state.pending = null
  timer.reset()
  setGroup(selected[0]?.group)
  if (!selection.size) showPhase('focus')
  else if (!state.hp) showPhase('defeat')
  else if (completion(state)) showPhase('victory')
  else showPhase(oldPhase === 'welcome' ? 'welcome' : 'paused')
  store()
}
function replaceState(next) {
  uiGeneration++
  question = next.pending?.question
  feedback = null
  crystalIndex = null
  delete stage.dataset.returnPhase
  state = next
  flashUI.reset()
  timer.reset(state.pending?.ms ?? 5000)
  setGroup((question && byId.get(question.id)?.group) || focusedConcepts(state)[0]?.group || collections[0].id)
  animate(state.playMode === 'flash' ? 'study-ready' : state.hp ? 'idle' : 'defeat')
  showPhase(state.hp ? (state.pending ? 'paused' : 'welcome') : 'defeat')
  audio.refresh()
  combat?.refresh()
  store()
}
function backupStatus(value) {
  const node = $('#backup-status')
  if (node) node.textContent = value
}
async function unlockForPlay() {
  audio.unlock().then(() => {
    if (!drawer.open && !document.hidden && (state.playMode === 'flash' || !['paused','welcome'].includes(phase))) audio.active(true)
  })
}
function startOrResume() {
  unlockForPlay()
  if (phase === 'paused') resume()
  else if (phase === 'welcome') enterRound()
}
musicToggle.addEventListener('click',() => {
  state.settings.music = !state.settings.music
  updateMusicToggle()
  audio.refresh()
  store()
  if (state.settings.music) unlockForPlay()
})
$('#settings').addEventListener('click',() => openDrawer())
$('#close').addEventListener('click',() => drawer.close())
$('#flash-focus-done').addEventListener('click',() => drawer.close())
$('#back').addEventListener('click',() => renderDrawer('settings'))
drawer.addEventListener('close',() => {
  audio.stop()
  if (state.playMode === 'flash') {
    flashUI.render()
    unlockForPlay()
  }
  combat?.active(true)
  hud()
})
stage.addEventListener('change',event => {
  if (event.target.matches('input[data-answer]')) submit(Number(event.target.dataset.answer))
})
stage.addEventListener('click',event => {
  const button = event.target.closest('button')
  if (!button || drawer.open) return
  if (button.dataset.answer !== undefined) { submit(Number(button.dataset.answer)); return }
  if (button.dataset.crystal !== undefined && phase === 'crystals') {
    crystalIndex = Number(button.dataset.crystal)
    if (!feedback.collected.has(crystalIndex)) {
      feedback.collected.add(crystalIndex)
      audio.cue('crystal')
      animate('crystal')
    }
    render()
    return
  }
  switch (button.id) {
    case 'open-flash': switchMode('flash'); break
    case 'start': case 'resume': startOrResume(); break
    case 'unknown': submit(null,'unknown'); break
    case 'next': if (phase === 'feedback') enterRound(); break
    case 'review': crystalIndex = null; showPhase('crystals'); break
    case 'all-crystals': crystalIndex = null; render(); break
    case 'return-feedback': crystalIndex = null; showPhase('feedback'); break
    case 'open-focus': openDrawer('focus'); break
    case 'open-map': openDrawer('map'); break
    case 'revive':
      if (state.hp) break
      revive(state)
      store()
      unlockForPlay()
      enterRound()
      animate('revive')
      audio.cue('revive')
      break
  }
})
function changeSetting(input) {
  const name = input.dataset.setting
  if (!name) return
  state.settings[name] = input.type === 'checkbox' ? input.checked : input.type === 'range' ? Number(input.value) : input.value
  if (name === 'music') updateMusicToggle()
  if (name === 'timer') {
    warning = 3
    timer.reset()
    if (state.pending) state.pending.ms = 5000
  }
  combat?.refresh()
  audio.refresh()
  store()
}
drawerContent.addEventListener('input',event => {
  if (event.target.type === 'range') changeSetting(event.target)
})
drawerContent.addEventListener('change',event => {
  const input = event.target
  if (input.dataset.focus || input.dataset.focusItem) {
    const selected = focusSelection()
    const changed = input.dataset.focus
      ? concepts.filter(c => c.group === input.dataset.focus).map(c => c.id)
      : [input.dataset.focusItem]
    for (const id of changed) {
      if (input.checked) selected.add(id)
      else selected.delete(id)
    }
    applyFocus(selected)
  } else if (input.type !== 'range') changeSetting(input)
})
drawerContent.addEventListener('click',async event => {
  const button = event.target.closest('button')
  if (!button) return
  if (button.dataset.section) { renderDrawer(button.dataset.section); return }
  switch (button.id) {
    case 'switch-mode':
      drawer.close()
      switchMode(state.playMode === 'flash' ? 'challenge' : 'flash')
      break
    case 'select-all': applyFocus(new Set(concepts.map(c => c.id))); break
    case 'clear-selection': applyFocus(new Set()); break
    case 'preview-music': {
      const playing = await audio.preview()
      const status = $('#audio-status')
      if (status) status.textContent = playing ? 'Previewing '+audio.label() :
        state.settings.music ? 'Audio unavailable in this browser' : 'Turn on background music to preview it.'
      break
    }
    case 'test-fx':
      if (await audio.unlock() && state.settings.effects) audio.cue('crystal')
      else notify('Sound effects are off or unavailable.')
      break
    case 'reconnect': {
      const connected = await audio.unlock()
      const status = $('#audio-status')
      if (status) status.textContent = connected ? 'Audio connected' : 'Audio unavailable in this browser'
      break
    }
    case 'export': {
      const url = URL.createObjectURL(new Blob([exportBackup(state)],{type:'application/json'}))
      const link = document.createElement('a')
      link.href = url
      link.download = 'memory-knight.backup.json'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url),30000)
      backupStatus('Backup exported.')
      break
    }
    case 'import': $('#backup-file').click(); break
    case 'copy': {
      const text = ['Memory Knight progress',...statsItems().map(([label,value]) => label+': '+value)].join('\n')
      try { await navigator.clipboard.writeText(text); backupStatus('Progress report copied.') }
      catch {
        const field = document.createElement('textarea')
        field.value = text
        field.setAttribute('aria-label','Progress report')
        field.readOnly = true
        drawerContent.append(field)
        field.select()
      }
      break
    }
    case 'reset':
      if (confirm('Reset all Memory Knight progress and settings on this device?')) {
        replaceState(newGame())
        renderDrawer('settings')
        backupStatus('Progress reset.')
      }
      break
  }
})
$('#backup-file').addEventListener('change',async event => {
  const file = event.target.files[0]
  if (!file) return
  try {
    if (file.size > 2_000_000) throw new Error('Backup is too large')
    const next = parseBackup(await file.text())
    if (confirm('Replace your current progress with this backup?')) {
      replaceState(next)
      renderDrawer('settings')
      backupStatus('Backup imported.')
    }
  } catch { backupStatus('Backup rejected. Your current progress is unchanged.') }
  finally { event.target.value = '' }
})
document.addEventListener('visibilitychange',() => {
  if (document.hidden) {
    pause()
    combat?.active(false)
  } else combat?.active(!drawer.open)
})
window.addEventListener('pagehide',pause)
window.addEventListener('keydown',event => {
  if (state.playMode === 'flash' || drawer.open || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input,textarea,select')) return
  if (phase === 'question' && /^[1-4]$/.test(event.key)) submit(Number(event.key)-1)
  if (event.key.toLowerCase() === 'p' && !['burst','victory','defeat'].includes(phase)) {
    if (phase === 'paused' || phase === 'welcome') startOrResume()
    else pause()
  }
})
if (!state.hp && !state.pending) phase = 'defeat'
if (state.playMode === 'flash') animate('study-ready')
else if (phase === 'defeat') animate('defeat')
render()
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register(new URL('service-worker.js',document.baseURI),{scope:'./'}).catch(() => {})
}
