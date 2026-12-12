import {byId,collections,concepts,directions,makeQuestion,shuffle} from './questions.js'

export const flashSetSize = 10
export const newFlashState = () => ({scope:'all',items:[],seen:[],session:null})

function uniqueIds(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id => byId.has(id)))] : []
}

export function restoreFlash(value) {
  const flash = newFlashState()
  if (!value || typeof value !== 'object') return flash
  if (['all','custom',...collections.map(c => c.id)].includes(value.scope)) flash.scope = value.scope
  flash.items = uniqueIds(value.items)
  flash.seen = uniqueIds(value.seen)
  const session = value.session
  if (!Array.isArray(session?.cards) || !session.cards.length || session.cards.length > flashSetSize) return flash
  const cards = session.cards
  const ids = cards.map(card => card?.id)
  if (new Set(ids).size !== cards.length || cards.some(card =>
    !byId.has(card?.id) || !directions(byId.get(card.id)).includes(card.direction))) return flash
  const indexes = list => Array.isArray(list) && list.length <= cards.length &&
    new Set(list).size === list.length && list.every(i => Number.isInteger(i) && i >= 0 && i < cards.length)
  if (!indexes(session.queue) || !indexes(session.review)) return flash
  flash.session = {
    cards:cards.map(({id,direction}) => ({id,direction})),
    queue:[...session.queue],review:[...session.review],
    revealed:session.queue.length > 0 && session.revealed === true,
  }
  return flash
}

export function flashPool(flash) {
  if (flash.scope === 'all') return concepts
  if (flash.scope === 'custom') return flash.items.map(id => byId.get(id))
  return concepts.filter(concept => concept.group === flash.scope)
}

export function startFlashSet(flash,pool = flashPool(flash),random = Math.random,{review = false} = {}) {
  const eligible = shuffle(pool,random)
  if (!eligible.length) return false
  const seen = new Set(flash.seen)
  const fresh = eligible.filter(concept => !seen.has(concept.id))
  const picked = (review ? eligible : [...fresh,...eligible.filter(concept => seen.has(concept.id))]).slice(0,flashSetSize)
  if (!review) flash.seen = [...new Set([...(fresh.length < picked.length ? [] : flash.seen),...picked.map(c => c.id)])]
  flash.session = {
    cards:picked.map(concept => ({id:concept.id,direction:shuffle(directions(concept),random)[0]})),
    queue:picked.map((_,i) => i),review:[],revealed:false,
  }
  return true
}

export function currentFlashQuestion(session) {
  const card = session?.cards[session.queue[0]]
  return card ? makeQuestion(byId.get(card.id),card.direction,[]) : null
}

export function rateFlash(session,again) {
  if (!session?.queue.length || !session.revealed) return false
  const current = session.queue.shift()
  if (again) {
    if (!session.review.includes(current)) session.review.push(current)
    session.queue.splice(Math.min(3,session.queue.length),0,current)
  }
  session.revealed = false
  return true
}
