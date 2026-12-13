import {collections,concepts,byId} from './questions.js'
import {defaults,freshConcept,isFocused,newGame} from './learning-engine.js'

const key = 'memory-knight-v1'
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const integer = (value, min = 0) => Number.isSafeInteger(value) && value >= min
const statuses = ['hunting','captured','conquered']
const countKeys = ['correct','incorrect','unknown','timeout']
const revisionKeys = ['correct','incorrect','unknown']
const normalizeName = name => name.toLowerCase().trim().replace(/[’‘]/g,"'").replace(/[–—]/g,'-')
// Compare older selections with the collections available when the save was made.
const originalGroups = [
  'ports','iana','private-ip','cables','laws','privacy','ip-law','nist',
  'crypto','eal','identity','intel','scap','interfaces','evidence','incident',
]
const version3Groups = [...originalGroups,'cmm','special-ip','sase']

// New sequences may reuse a name that already belonged to a legacy concept.
const aliases = new Map()
for (const concept of concepts) {
  const name = normalizeName(concept.name)
  if (!aliases.has(name)) aliases.set(name,concept.id)
}
for (const [name,id] of Object.entries({
  dhcp:'ports:dhcp',rdp:'ports:rdp','imap':'ports:imap',
  'sql server':'ports:sql-server','docker rest api':'ports:docker','cat6a/7':'cables:cat6a7',
  'fisma':'laws:fisma','glba':'laws:glba','glass-steagall act':'ip-law:glass-steagall',
  'nfs':'ports:nfs','api':'interfaces:api','ui':'interfaces:ui',
  'library of congress':'ip-law:loc','smtp with tls':'ports:submission',
  'u.s. copyright office':'ip-law:loc','smtp submission with starttls':'ports:submission',
  'copyright term':'ip-law:term-copyright','work made for hire':'ip-law:term-hire',
  '10.0.0.0/8':'private-ip:rfc1918-10','172.16.0.0/12':'private-ip:rfc1918-172',
  '192.168.0.0/16':'private-ip:rfc1918-192',
})) aliases.set(name,id)

function settingsFrom(data) {
  const settings = {...defaults}
  for (const [name,initial] of Object.entries(defaults)) {
    const value = data?.[name]
    if (typeof initial === 'boolean' && typeof value === 'boolean') settings[name] = value
    if (typeof initial === 'number' && typeof value === 'number' && value >= 0 && value <= 1) settings[name] = value
  }
  if (['weakness','bonus'].includes(data?.cooldown)) settings.cooldown = data.cooldown
  return settings
}
function migrate(data, records, state) {
  const round = [data.round,data.rounds,data.totalRounds,data.stats?.round].find(value => integer(value))
  state.round = round ?? 0
  const matched = new Set()
  for (const [name,old] of Object.entries(records)) {
    const id = byId.has(name) ? name : aliases.get(normalizeName(name))
    if (!id || matched.has(id) || !object(old)) {
      state.archive[name] = old
      continue
    }
    matched.add(id)
    const record = state.records[id]
    const level = typeof old.level === 'string' ? old.level.toLowerCase() : old.level
    if (level === 'conquered' || level === 2) record.state = 'conquered'
    if (level === 'captured' || level === 1) record.state = 'captured'
    record.hits = record.state !== 'hunting' ? 2 : Number(old.cycle === 1)
    record.due = record.state === 'captured' ? (integer(old.due) ? old.due : state.round + 10) : null
    record.last = integer(old.last,-1) ? old.last : -1
    record.directions = Array.isArray(old.directions) ? old.directions.filter(x => typeof x === 'string') : []
    for (const name of countKeys) {
      if (integer(old[name])) record[name] = old[name]
    }
    if (integer(old.to)) record.timeout = old.to
    if (Array.isArray(old.h)) record.incorrect = Math.max(record.incorrect,old.h.filter(x => x === false || x === 'incorrect').length)
    // Keep original fields available even when their format has no verified interpretation.
    state.archive[name] = old
  }
  return state
}

function check(condition) {
  if (!condition) throw new Error('This file is not a valid Memory Knight backup.')
}
function pendingFrom(pending,state) {
  if (!object(pending) || !object(pending.question) || !integer(pending.ms) || pending.ms > 5000) return null
  const q = pending.question
  if (!['battle','escape','revision'].includes(q.mode) || typeof q.prompt !== 'string' || !Array.isArray(q.choices) ||
    q.choices.length < 2 || q.choices.length > 4 ||
    q.choices.some(option => !object(option) || typeof option.text !== 'string') ||
    q.choices.filter(option => option.correct === true).length !== 1) return null
  const c = byId.get(q.id)
  if (!c) return null
  if (q.mode !== 'revision') {
    if (!isFocused(state,c) || !state.hp) return null
    const record = state.records[c.id]
    if (q.mode === 'escape' && (record.state !== 'captured' || record.due > state.round)) return null
    if (q.mode === 'battle' && record.state !== 'hunting') return null
  }
  return pending
}
export function parseBackup(json) {
  const parsed = JSON.parse(json)
  check(object(parsed))
  const data = parsed.format === 'Memory Knight' && object(parsed.progress) ? parsed.progress : parsed
  const state = newGame()
  state.archive = Object.assign(Object.create(null),object(data.archive) ? data.archive : {})
  state.settings = settingsFrom(data.settings)
  if (Array.isArray(data.selected)) {
    state.selected = [...new Set(data.selected.filter(id => collections.some(c => c.id === id)))]
    const previousGroups = data.version === 3 ? version3Groups : originalGroups
    const includesCmm = !data.records?.['cmm:levels'] || state.selected.includes('cmm')
    if ([1,2,3].includes(data.version) && includesCmm && previousGroups.every(id => state.selected.includes(id))) {
      state.selected = collections.map(c => c.id)
    }
  }
  if (Array.isArray(data.selectedItems)) {
    state.selectedItems = [...new Set(data.selectedItems.filter(id => byId.has(id) && !state.selected.includes(byId.get(id).group)))]
  }
  for (const name of ['hp','xp','combo','bestCombo','bursts','defeats','round']) {
    if (integer(data[name]) && (name !== 'hp' || data[name] <= 100)) state[name] = data[name]
  }
  state.hugReady = state.hp > 0 && data.hugReady === true
  if (object(data.enemyDamage)) {
    for (const {id} of collections) {
      const damage = data.enemyDamage[id]
      if (integer(damage,1) && damage < 100) state.enemyDamage[id] = damage
    }
  }
  if (![1,2,3,state.version].includes(data.version)) {
    const version = String(data.version ?? data.v ?? parsed.version ?? '').replace(/^v/i,'')
    const records = [data.records,data.concepts,data.progress,data.mastery,data.p,data.data].find(object)
    check(/^1[3-6](?:\.\d+)?$/.test(version) && records &&
      Object.values(records).some(value => object(value) && 'level' in value))
    return migrate(data,records,state)
  }
  check(object(data.records) && integer(data.round) && integer(data.hp) && data.hp <= 100 &&
    object(data.revision) && revisionKeys.every(k => integer(data.revision[k])))
  for (const [id,record] of Object.entries(data.records)) {
    if (!byId.has(id)) {
      state.archive[id] = record
      continue
    }
    check(object(record) && statuses.includes(record.state) && integer(record.hits) && record.hits <= 2 &&
      integer(record.last,-1) && countKeys.every(k => integer(record[k])) &&
      (record.state === 'captured' ? integer(record.due) : record.due === null) &&
      Array.isArray(record.directions) && record.directions.every(value => typeof value === 'string') &&
      object(record.revision) && revisionKeys.every(k => integer(record.revision[k])) && integer(record.revision.last,-1))
    state.records[id] = {...freshConcept(),...record}
  }
  state.revision = {...state.revision,...data.revision}
  state.last = byId.has(data.last) ? data.last : null
  if (data.version === state.version) state.pending = pendingFrom(data.pending,state)
  return state
}
export function load(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(key)
    return raw ? parseBackup(raw) : newGame()
  } catch {
    return newGame()
  }
}
export function save(state,storage = globalThis.localStorage) {
  try { storage.setItem(key,JSON.stringify(state)); return true } catch { return false }
}
export function exportBackup(state) {
  return JSON.stringify({format:'Memory Knight',progress:state},null,2)
}
