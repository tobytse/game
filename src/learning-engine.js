import {byId,collections,concepts,directions,makeQuestion,shuffle} from './questions.js'
import {newFlashState} from './flashcards.js'

const WRONG_ANSWER_DAMAGE = 20

export const defaults = Object.freeze({
  timer:false, distractors:false, cooldown:'weakness', bursts:true, music:true,
  musicVolume:0.25, dynamic:true, effects:true, effectsVolume:0.7, haptics:true, arena:true, camera:true,
})
export const freshConcept = () => ({
  state:'hunting', hits:0, due:null, last:-1, correct:0, incorrect:0, unknown:0, timeout:0,
  directions:[], lastDirection:null, revision:{correct:0,incorrect:0,unknown:0,last:-1},
})
export function newGame() {
  return {version:3, settings:{...defaults}, playMode:'challenge', flash:newFlashState(),
    selected:collections.map(c => c.id), selectedItems:[], hp:100, xp:0, combo:0,
    bestCombo:0, bursts:0, defeats:0, round:0, last:null, hugReady:false, enemyDamage:{},
    records:Object.fromEntries(concepts.map(c => [c.id,freshConcept()])),
    revision:{correct:0,incorrect:0,unknown:0}, archive:{}, pending:null}
}

export const mistakes = record => record.incorrect + record.unknown + record.timeout
export const isFocused = (state,concept) => state.selected.includes(concept.group) || state.selectedItems.includes(concept.id)
export const focusedConcepts = state => concepts.filter(concept => isFocused(state,concept))
export function progress(state, group) {
  const result = {hunting:0,captured:0,conquered:0,total:0}
  for (const concept of concepts) {
    if (group && group !== concept.group) continue
    result[state.records[concept.id].state]++
    result.total++
  }
  return result
}
export function completion(state) {
  const total = progress(state)
  if (total.conquered === total.total) return 'Campaign Conquered'
  const focus = focusedConcepts(state)
  if (focus.length && focus.every(c => state.records[c.id].state === 'conquered')) return 'Focus Conquered'
  return null
}
export function monsterHP(state, group) {
  const pool = concepts.filter(c => c.group === group)
  const remaining = pool.reduce((sum,c) => {
    const {state:status,hits} = state.records[c.id]
    return sum + (status === 'hunting' ? 3 - hits : status === 'captured' ? 1 : 0)
  },0)
  if (!remaining) return 0
  const masteryHP = Math.ceil(remaining / (pool.length * 3) * 100)
  return Math.max(1,masteryHP - (state.enemyDamage[group] ?? 0))
}

function pickDirection(c,record,random) {
  const options = shuffle(directions(c),random)
  return options.find(option => !record.directions.includes(option)) ??
    options.find(option => option !== record.lastDirection) ?? options[0]
}
export function nextQuestion(state, random = Math.random) {
  if (!state.hp) return null
  const focus = focusedConcepts(state)
  if (focus.every(c => state.records[c.id].state === 'conquered')) return null
  const due = focus.filter(c => state.records[c.id].state === 'captured' && state.records[c.id].due <= state.round)
    .sort((a,b) => state.records[a.id].due - state.records[b.id].due)
  let mode = 'escape'
  let target = due[0]
  if (!target) {
    mode = 'battle'
    const candidates = shuffle(focus.filter(c => state.records[c.id].state === 'hunting'),random)
    candidates.sort((a,b) => (a.id === state.last) - (b.id === state.last) ||
      Number(mistakes(state.records[b.id]) > 0) - Number(mistakes(state.records[a.id]) > 0) ||
      state.records[a.id].last - state.records[b.id].last)
    target = candidates[0]
  }
  if (target) {
    // Other cards from the topic provide answer choices even in a one-item focus.
    const pool = concepts.filter(c => c.group === target.group)
    return {...makeQuestion(target,pickDirection(target,state.records[target.id],random),pool,random),mode}
  }

  const revisionPool = shuffle(concepts,random)
  const weakness = c => !isFocused(state,c) && mistakes(state.records[c.id]) > 0
  const isCaptured = c => state.records[c.id].state === 'captured'
  revisionPool.sort((a,b) => Number(isCaptured(a)) - Number(isCaptured(b)) ||
    (state.settings.cooldown === 'weakness' ? Number(weakness(b)) - Number(weakness(a)) : 0) ||
    state.records[a.id].revision.last - state.records[b.id].revision.last)
  const review = revisionPool[0]
  return {...makeQuestion(review,pickDirection(review,state.records[review.id],random),concepts,random),mode:'revision'}
}

// The controller stores one pending round. It clears it before any animation starts.
export function answer(state, question, outcome) {
  const record = state.records[question.id]
  const correct = outcome === 'correct'
  const canHug = correct && state.hugReady
  state.hugReady = false
  state.round++
  if (question.mode === 'revision') {
    const key = outcome === 'timeout' ? 'unknown' : outcome
    state.revision[key]++
    if (record) {
      record.revision[key]++
      record.revision.last = state.round
    }
    return {correct,outcome}
  }

  const concept = byId.get(question.id)
  record[outcome]++
  record.last = state.round
  record.lastDirection = question.direction
  if (!record.directions.includes(question.direction)) record.directions.push(question.direction)
  state.last = question.id
  const result = {correct,outcome}
  if (correct) {
    const enemyBefore = canHug ? monsterHP(state,concept.group) : 0
    state.combo++
    state.bestCombo = Math.max(state.bestCombo,state.combo)
    result.critical = state.combo >= 3
    result.earned = result.critical ? 20 : 10
    if (state.combo % 3 === 0) {
      if (state.settings.bursts) state.bursts++
      result.burst = state.combo
    }
    if (question.mode === 'escape') {
      record.state = 'conquered'
      record.due = null
      result.conquered = true
      result.earned += 40
      const counts = progress(state,concept.group)
      if (counts.conquered === counts.total) {
        result.boss = concept.group
      }
    } else {
      record.hits++
      if (record.hits === 2) {
        record.state = 'captured'
        record.due = state.round + 10
        result.captured = true
        result.earned += 15
      }
    }
    if (canHug) {
      // The last point of an unconquered boss is reserved for mastery.
      const available = result.boss ? enemyBefore : monsterHP(state,concept.group) - 1
      const transferred = Math.min(WRONG_ANSWER_DAMAGE,100 - state.hp,available)
      if (transferred > 0) {
        result.healed = transferred
        state.hp += transferred
        state.enemyDamage[concept.group] = (state.enemyDamage[concept.group] ?? 0) + transferred
      }
    }
    if (result.boss) {
      state.hp = 100
      delete state.enemyDamage[concept.group]
    }
    state.xp += result.earned
  } else {
    result.escaped = question.mode === 'escape'
    record.state = 'hunting'
    record.hits = 0
    record.due = null
    state.combo = 0
    state.hp = Math.max(0,state.hp - WRONG_ANSWER_DAMAGE)
    state.hugReady = outcome === 'incorrect' && state.hp > 0
    if (state.hp === 0) {
      state.defeats++
      result.defeat = true
    }
  }
  return result
}
export function revive(state) {
  if (!state.hp) state.hp = 100
}
export function totals(state) {
  const sum = {correct:0,incorrect:0,unknown:0,timeout:0}
  for (const record of Object.values(state.records)) {
    for (const key of Object.keys(sum)) sum[key] += record[key]
  }
  const attempts = sum.correct + sum.incorrect + sum.unknown + sum.timeout
  return {...sum,attempts,accuracy:attempts ? Math.round(sum.correct / attempts * 100) : 0}
}
