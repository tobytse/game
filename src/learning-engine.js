import {byId,collections,concepts,directions,makeQuestion,shuffle} from './questions.js'

export const defaults = Object.freeze({
  timer:false, distractors:false, cooldown:'weakness', bursts:true, music:true,
  musicVolume:0.25, dynamic:true, effects:true, effectsVolume:0.7, haptics:true, arena:true, camera:true,
})
export const freshConcept = () => ({
  state:'hunting', hits:0, due:null, last:-1, correct:0, incorrect:0, unknown:0, timeout:0,
  directions:[], lastDirection:null, revision:{correct:0,incorrect:0,unknown:0,last:-1},
})
export function newGame() {
  return {version:1, settings:{...defaults}, selected:collections.map(c => c.id), hp:100, xp:0, combo:0,
    bestCombo:0, bursts:0, defeats:0, round:0, last:null,
    records:Object.fromEntries(concepts.map(c => [c.id,freshConcept()])),
    revision:{correct:0,incorrect:0,unknown:0}, archive:{}, pending:null}
}

export const mistakes = record => record.incorrect + record.unknown + record.timeout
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
  if (state.selected.length && state.selected.every(group => {
    const counts = progress(state,group)
    return counts.conquered === counts.total
  })) return 'Focus Conquered'
  return null
}
export function monsterHP(state, group) {
  const pool = concepts.filter(c => c.group === group)
  const remaining = pool.reduce((sum,c) => {
    const {state:status,hits} = state.records[c.id]
    return sum + (status === 'hunting' ? 3 - hits : status === 'captured' ? 1 : 0)
  },0)
  return Math.ceil(remaining / (pool.length * 3) * 100)
}

const bonus = [
  ['Which property ensures data remains available to authorized users when needed?', 'Availability','Integrity','Confidentiality','Nonrepudiation','可用性：需要時能存取。'],
  ['What principle limits access to the minimum needed for the task?', 'Least privilege','Separation of duties','Job rotation','Mandatory vacation','最小權限：只給工作所需。'],
  ['Which recovery metric measures the maximum acceptable amount of data loss in time?', 'RPO','RTO','MTTR','MTBF','RPO 衡量可容許遺失多少時間的資料。'],
  ['Which control is designed to discover an incident after or while it occurs?', 'Detective','Preventive','Deterrent','Corrective','偵測控制用於發現事件。'],
  ['Which process makes sense of log entries by aligning their timestamps?', 'Time synchronization','Data masking','Tokenization','Dictionary compression','校時有助比對紀錄。'],
  ['Which design uses controls at multiple independent layers?', 'Defense in depth','Single sign-on','Federation','Transitive trust','縱深防禦使用多層控制。'],
  ['Which type of assessment includes a narrated scenario and discussion with stakeholders?', 'Tabletop exercise','Full interruption test','Parallel test','Checklist review','桌上演練以情境討論應對。'],
  ['Which principle requires multiple parties to share responsibility for a sensitive process?', 'Separation of duties','Fail-open design','Single sign-on','Job rotation','職責分離避免一人完成敏感流程。'],
  ['Which term refers to evidence showing when a particular person held a collected item?', 'Chain of custody','Due care','Data remanence','Threat modeling','保管鏈記錄證物的交接。'],
  ['Which recovery metric is the targeted time to restore a service after disruption?', 'RTO','RPO','MTBF','Maximum data loss','RTO 衡量恢復服務的目標時間。'],
]
const shields = ['◆','✦','⬢','▲']
function bonusQuestion(state, random) {
  const index = state.round % bonus.length
  const [prompt,correct,...rest] = bonus[index]
  const tip = rest.pop()
  return {id:'bonus:'+index, mode:'revision', prompt, tip, choices:shuffle([
    {text:correct,correct:true},...rest.map(text => ({text,explanation:`The correct answer is ${correct}.`}))
  ],random)}
}
function pickDirection(c,record,random) {
  const options = shuffle(directions(c),random)
  return options.find(option => !record.directions.includes(option)) ??
    options.find(option => option !== record.lastDirection) ?? options[0]
}
export function nextQuestion(state, random = Math.random) {
  if (!state.selected.length || !state.hp || completion(state)) return null
  const pool = concepts.filter(c => state.selected.includes(c.group))
  const due = pool.filter(c => state.records[c.id].state === 'captured' && state.records[c.id].due <= state.round)
    .sort((a,b) => state.records[a.id].due - state.records[b.id].due)
  let mode = 'escape'
  let target = due[0]
  if (!target) {
    mode = 'battle'
    const candidates = shuffle(pool.filter(c => state.records[c.id].state === 'hunting'),random)
    candidates.sort((a,b) => (a.id === state.last) - (b.id === state.last) ||
      Number(mistakes(state.records[b.id]) > 0) - Number(mistakes(state.records[a.id]) > 0) ||
      state.records[a.id].last - state.records[b.id].last)
    target = candidates[0]
  }
  if (target) return {...makeQuestion(target,pickDirection(target,state.records[target.id],random),pool,random),mode}

  if (state.settings.cooldown === 'shield') {
    const [symbol] = shuffle(shields,random)
    return {id:'shield',mode:'revision',prompt:`Match the shield rune ${symbol}`,tip:'配對盾牌符文。',
      choices:shuffle(shields.map(text => ({text,correct:text===symbol})),random)}
  }
  if (state.settings.cooldown === 'weakness') {
    const eligible = shuffle(concepts.filter(c => !state.selected.includes(c.group) &&
      state.records[c.id].state !== 'captured' && mistakes(state.records[c.id])),random)
    eligible.sort((a,b) => state.records[a.id].revision.last - state.records[b.id].revision.last)
    const weak = eligible[0]
    if (weak) return {...makeQuestion(weak,pickDirection(weak,state.records[weak.id],random),concepts,random),mode:'revision'}
  }
  return bonusQuestion(state,random)
}

// The controller stores one pending round. It clears it before any animation starts.
export function answer(state, question, outcome) {
  const record = state.records[question.id]
  const correct = outcome === 'correct'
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
        state.hp = 100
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
    state.xp += result.earned
  } else {
    result.escaped = question.mode === 'escape'
    record.state = 'hunting'
    record.hits = 0
    record.due = null
    state.combo = 0
    state.hp = Math.max(0,state.hp - 20)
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
