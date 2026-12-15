import {characters,groups} from './characters.js'
import {bank,finishHelp,grade,progress,readReader,stars,startRound,storageKey} from './round.js'
import {celebrate,readAloud,stopVoice} from './voice.js'

const $ = id => document.getElementById(id)
const reader = readReader()
const panel = $('panel')
const game = $('game')
let scene
let focus
let noticeTimer
let celebrating = false

function notify(text) {
  $('notice').textContent = text
  $('notice').hidden = false
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => $('notice').hidden = true,3200)
}

function save() {
  try {
    localStorage.setItem(storageKey,JSON.stringify(reader))
  } catch {
    notify('未能在此裝置儲存進度')
  }
}

function speak(entry) {
  readAloud(entry,() => notify('未能播放粵音，請再試一次'))
}

function setStars() {
  const {items,correct} = reader.round
  $('score').textContent = stars(reader)
  $('progress').setAttribute('aria-label',`獲得 ${correct.length} 顆星，共 ${items.length} 顆`)
  const star = '<svg aria-hidden="true"><use href="#star"/></svg>'
  $('progress').innerHTML = items.length > 5
    ? `<span class="gold">${star}</span> ${correct.length} / ${items.length}`
    : items.map((_,i) => `<span class="${i < correct.length ? 'gold' : ''}">${star}</span>`).join('')
}

function render() {
  const {queue,correct,help,items} = reader.round
  const entry = bank.get(queue[0])
  const mode = !entry ? 'done' : help ? 'help' : 'ask'
  game.dataset.mode = mode
  $('prompt').textContent = {ask:'大聲讀出來',help:'跟我讀一次',done:'完成這一輪'}[mode]
  $('help').hidden = $('correct').hidden = mode !== 'ask'
  $('repeat').hidden = $('advance').hidden = !help
  $('summary').hidden = $('again').hidden = !!entry
  $('square').hidden = !entry
  $('example').hidden = !help
  $('character').textContent = entry?.char ?? ''
  $('example').textContent = help ? entry.word : ''
  $('advance').firstChild.nodeValue = queue.length === 1 ? '看成績' : '下一個'
  setStars()
  if (!entry) {
    $('summary').innerHTML = `<b>讀啱 ${correct.length} / ${items.length} 個字</b>
      <p>按字聽粵音</p><div>${items.map(char =>
        `<button data-listen="${char}" class="${correct.includes(char) ? 'known' : 'practice'}">${char}</button>`
      ).join('')}</div>`
  }
  save()
}

$('correct').onclick = () => {
  if (celebrating) return
  celebrating = true
  grade(reader,true)
  save()
  setStars()
  $('prompt').textContent = '讀啱喇！'
  game.dataset.mode = 'reward'
  if (reader.cheers) celebrate()
  scene?.attack()
  $('correct').disabled = $('help').disabled = true
  setTimeout(() => {
    celebrating = false
    $('correct').disabled = $('help').disabled = false
    render()
  },1050)
}
$('help').onclick = () => {
  grade(reader,false)
  render()
  speak(bank.get(reader.round.queue[0]))
}
$('repeat').onclick = () => speak(bank.get(reader.round.queue[0]))
$('advance').onclick = () => {
  stopVoice()
  finishHelp(reader)
  render()
}
$('summary').onclick = event => {
  const char = event.target.dataset.listen
  if (char) speak(bank.get(char))
}
$('again').onclick = () => {
  stopVoice()
  startRound(reader)
  render()
}

function openPanel(picker) {
  if (celebrating) return
  stopVoice()
  $('panel-title').textContent = picker ? '字庫與進度' : '家長設定'
  $('preferences').hidden = picker
  $('picker').hidden = !picker
  if (picker) {
    focus = new Set(reader.focus)
    renderGroups()
  } else {
    $('length').value = reader.length
    $('cheers').checked = reader.cheers
  }
  if (!panel.open) panel.showModal()
}
$('settings').onclick = () => openPanel(false)
$('library').onclick = $('change-focus').onclick = () => openPanel(true)
$('close').onclick = () => panel.close()
$('cheers').onchange = event => {
  reader.cheers = event.target.checked
  save()
}
$('length').onchange = event => {
  reader.length = Number(event.target.value)
  save()
}

function renderGroups() {
  const status = {new:'未讀',practice:'要重溫',known:'識讀',mastered:'已熟習'}
  const counts = {new:0,practice:0,known:0,mastered:0}
  $('groups').innerHTML = groups.map(group => {
    const items = characters.filter(item => item.group === group)
    const controls = items.map(({char}) => {
      const level = progress(reader.records[char])
      counts[level]++
      return `<label class="${level}"><input type="checkbox" data-char="${char}" aria-label="${char}"><span>${char}</span></label>`
    })
    return `<section><div class="group-heading"><input type="checkbox" aria-label="全選${group}">
      <button aria-expanded="false">${group}<small></small><svg aria-hidden="true"><use href="#next"/></svg></button>
    </div><div class="letters" hidden>${controls.join('')}</div></section>`
  }).join('')
  $('stats').innerHTML = Object.keys(status).map(key =>
    `<span class="${key}">${status[key]} ${counts[key]}</span>`).join('')
  $('practice').disabled = !counts.practice
  syncSelection()
  $('groups').scrollTop = 0
}

function syncSelection() {
  for (const section of $('groups').children) {
    const box = section.querySelector('input')
    const choices = section.querySelectorAll('[data-char]')
    let count = 0
    for (const input of choices) {
      input.checked = focus.has(input.dataset.char)
      if (input.checked) count++
    }
    box.checked = choices.length === count
    box.indeterminate = count > 0 && count < choices.length
    section.querySelector('small').textContent = count+' / '+choices.length
  }
  $('selection').textContent = `已選 ${focus.size} / ${characters.length} 字`
  $('apply').disabled = !focus.size
}

$('groups').onclick = event => {
  const button = event.target.closest('button')
  if (!button) return
  const list = button.closest('section').querySelector('.letters')
  list.hidden = !list.hidden
  button.setAttribute('aria-expanded',String(!list.hidden))
}
$('groups').onchange = event => {
  const box = event.target
  const targets = box.dataset.char ? [box] : box.closest('section').querySelectorAll('[data-char]')
  for (const input of targets) {
    if (box.checked) focus.add(input.dataset.char)
    else focus.delete(input.dataset.char)
  }
  syncSelection()
}
$('all').onclick = () => {
  focus = new Set(bank.keys())
  syncSelection()
}
$('clear').onclick = () => {
  focus.clear()
  syncSelection()
}
$('practice').onclick = () => {
  focus = new Set([...bank.keys()].filter(char => progress(reader.records[char]) === 'practice'))
  syncSelection()
}
$('apply').onclick = () => {
  reader.focus = [...focus]
  startRound(reader)
  panel.close()
  render()
}
if (!reader.round) startRound(reader)
render()
const canvas = document.querySelector('canvas')
canvas.addEventListener('webglcontextlost',() => game.classList.add('flat'))
canvas.addEventListener('webglcontextrestored',() => game.classList.remove('flat'))
import('./scene.js').then(({createScene}) => {
  scene = createScene(canvas,game)
}).catch(() => game.classList.add('flat'))
document.addEventListener('visibilitychange',() => {
  if (document.hidden) stopVoice()
})
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('../service-worker.js',{scope:'../'}).catch(() => {})
}
