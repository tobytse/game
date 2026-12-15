import {characters} from './characters.js'
import {monsters} from './monsters.js'

export const bank = new Map(characters.map(entry => [entry.char,entry]))
export const lengths = [5,10,15]
export const storageKey = 'panda-reading-v1'

export function newReader() {
  return {focus:[...bank.keys()],length:5,cheers:true,records:{},round:null,monster:monsters[0].id}
}

export function resetProgress(reader) {
  reader.records = {}
  reader.monster = monsters[0].id
  startRound(reader)
}

export function progress(record) {
  if (!record) return 'new'
  if (!record.streak) return 'practice'
  return record.streak >= 3 ? 'mastered' : 'known'
}

export function stars(reader) {
  return Object.values(reader.records).reduce((sum,record) => sum + record.hits,0)
}

export function selectMonster(reader,id) {
  const choice = monsters.find(monster => monster.id === id)
  if (!choice || stars(reader) < choice.stars) return false
  reader.monster = choice.id
  return true
}

// Begin each set with a mix of unfamiliar characters and ones needing practice.
// Missed characters get a second, unprompted attempt after two others when possible.
export function startRound(reader,random = Math.random) {
  const candidates = reader.focus.map(char => {
    const record = reader.records[char]
    const rank = record ? Math.min(3,record.streak) : 0
    return {char,rank,last:record?.last ?? 0,tie:random()}
  })
  const missed = candidates.filter(item => reader.records[item.char] && !item.rank)
  const others = candidates.filter(item => !reader.records[item.char] || item.rank)
  const priority = (a,b) => a.rank-b.rank || a.last-b.last || a.tie-b.tie
  missed.sort(priority)
  others.sort(priority)
  const first = missed.splice(0,Math.ceil(reader.length/2))
  const queue = [...first,...others,...missed].slice(0,reader.length).map(item => item.char)
  if (!Object.keys(reader.records).length && reader.focus.includes('狗')) {
    // The first reading uses the familiar example 小狗.
    const index = queue.indexOf('狗')
    if (index >= 0) queue.splice(index,1)
    queue.unshift('狗')
    queue.length = Math.min(queue.length,reader.length)
  }
  reader.round = {queue,items:[...queue],correct:[],missed:[],help:false}
}

export function grade(reader,correct,now = Date.now()) {
  const round = reader.round
  if (round.help || !round.queue.length) return
  const char = round.queue[0]
  const record = reader.records[char] ??= {hits:0,misses:0,streak:0}
  record.last = now
  if (correct) {
    record.hits++
    record.streak++
    round.correct.push(char)
    round.queue.shift()
  } else {
    record.misses++
    record.streak = 0
    round.help = true
  }
}

export function finishHelp(reader) {
  const round = reader.round
  if (!round.help) return
  const char = round.queue.shift()
  round.help = false
  if (round.missed.includes(char)) return
  round.missed.push(char)
  if (round.queue.length) round.queue.splice(2,0,char)
}

export function readReader() {
  const fresh = newReader()
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    if (!data) return fresh
    const focus = [...new Set(data.focus.filter(char => bank.has(char)))]
    if (!focus.length) return fresh
    const reader = {...fresh,focus,cheers:data.cheers !== false}
    if (lengths.includes(data.length)) reader.length = data.length
    for (const [char,record] of Object.entries(data.records)) {
      if (bank.has(char) && [record.hits,record.misses,record.streak,record.last]
        .every(value => Number.isSafeInteger(value) && value >= 0)) reader.records[char] = record
    }
    selectMonster(reader,data.monster)
    const round = data.round
    if (round && [round.items,round.queue,round.correct,round.missed].every(list =>
      Array.isArray(list) && list.every(char => focus.includes(char))) && round.items.length &&
      (!round.help || round.queue.length)) reader.round = round
    return reader
  } catch {
    return fresh
  }
}
