import test from 'node:test'
import assert from 'node:assert/strict'
import {byId,collections,concepts,directions,makeQuestion} from '../src/questions.js'
import {answer,completion,monsterHP,newGame,nextQuestion,revive,totals} from '../src/learning-engine.js'
import {exportBackup,load,parseBackup,save} from '../src/storage.js'
import {createTimer} from '../src/timer.js'
import {studyFeedback} from '../src/study-points.js'
import {cmmLevels} from '../src/sw-cmm.js'
import {currentFlashQuestion,flashPool,rateFlash,restoreFlash,startFlashSet} from '../src/flashcards.js'

const deterministic = () => .999
const first = concepts[0]
const target = (c = first, mode = 'battle', direction = 'forward') => ({id:c.id,mode,direction})
const answerNeutral = state => answer(state,{id:'ports:kerberos',mode:'revision'},'correct')
const capture = (state,c = first) => {
  answer(state,target(c),'correct')
  answer(state,target(c),'correct')
  return state.records[c.id]
}

test('flash sets save their revealed card, repeat after three cards, and leave battle mastery separate',() => {
  const state = newGame()
  state.playMode = 'flash'
  assert.equal(startFlashSet(state.flash,undefined,deterministic),true)
  const {session} = state.flash
  assert.equal(session.cards.length,10)
  const first = currentFlashQuestion(session)
  assert.equal(rateFlash(session,true),false)
  session.revealed = true
  const restored = parseBackup(exportBackup(state))
  assert.equal(restored.playMode,'flash')
  assert.equal(restored.flash.session.revealed,true)
  const saved = restored.flash.session
  assert.equal(rateFlash(saved,true),true)
  assert.equal(saved.queue[3],0)
  for (let i=0;i<3;i++) {
    saved.revealed = true
    rateFlash(saved,false)
  }
  assert.equal(currentFlashQuestion(saved).prompt,first.prompt)
  assert.deepEqual(restored.records,state.records)
  assert.equal(restored.xp,0)
  const seen = new Set(restored.flash.seen)
  startFlashSet(restored.flash,undefined,deterministic)
  assert.ok(restored.flash.session.cards.every(card => !seen.has(card.id)))
})
test('old flash-card scopes migrate to the same cards in the shared focus picker',() => {
  assert.equal(flashPool(restoreFlash({scope:'all'})).length,concepts.length)
  assert.deepEqual(flashPool(restoreFlash({scope:'private-ip'})),concepts.filter(c => c.group === 'private-ip'))
  const custom = restoreFlash({scope:'custom',items:['ports:ldap','missing','ports:ldap']})
  assert.deepEqual(flashPool(custom).map(c => c.id),['ports:ldap'])
  assert.deepEqual(flashPool(restoreFlash({selection:[]})),[])
})

test('a wrong answer arms one recovery hug that survives a reload',() => {
  const state = newGame()
  const question = target()
  answer(state,question,'incorrect')
  answer(state,question,'incorrect')
  assert.equal(state.hp,60)
  const restored = parseBackup(exportBackup(state))
  assert.equal(answer(restored,question,'correct').healed,20)
  assert.equal(restored.hp,80)
  assert.equal(restored.enemyDamage[first.group],20)
  assert.equal(monsterHP(restored,first.group),monsterHP({...restored,enemyDamage:{}},first.group)-20)
  assert.equal(answer(restored,question,'correct').healed,undefined)
  assert.equal(restored.hp,80)
})

test('a recovery hug leaves the last point of enemy HP for mastery',() => {
  const state = newGame()
  const question = target()
  answer(state,question,'incorrect')
  state.enemyDamage[first.group] = 97
  assert.equal(answer(state,question,'correct').healed,1)
  assert.equal(state.hp,81)
  assert.equal(monsterHP(state,first.group),1)
})

test('159 permanent, unique concepts match the 19 collection sizes',() => {
  assert.equal(concepts.length,159)
  assert.equal(collections.length,19)
  assert.equal(new Set(concepts.map(c => c.id)).size,159)
  for (const c of collections) assert.equal(concepts.filter(x => x.group === c.id).length,c.total)
})
test('SW-CMM stages, counts and every key process area are quizzed and explained',() => {
  assert.deepEqual(cmmLevels.map(level => level.name),['Initial','Repeatable','Defined','Managed','Optimizing'])
  const counts = byId.get('cmm:counts')
  const question = makeQuestion(counts,'cmm-counts',[counts],deterministic)
  assert.equal(question.choices.find(choice => choice.correct).text,'0 → 6 → 7 → 2 → 3')
  for (const level of cmmLevels) {
    const concept = byId.get('cmm:level-'+level.number)
    const question = makeQuestion(concept,'cmm-level-count',[concept],deterministic)
    assert.equal(question.choices.find(choice => choice.correct).text,String(level.areas.length))
    const feedback = studyFeedback(question)
    if (level.areas.length) assert.deepEqual(feedback.points,level.areas.map(([,name]) => name))
    assert.equal(feedback.note,level.tip)
    for (const [key,name] of level.areas) {
      const area = byId.get('cmm:'+key)
      const levelQuestion = makeQuestion(area,'cmm-area-level',[area],deterministic)
      assert.equal(levelQuestion.choices.find(choice => choice.correct).text,level.label)
      const areaQuestion = makeQuestion(area,'cmm-level-area',[area],deterministic)
      assert.equal(areaQuestion.choices.find(choice => choice.correct).text,name)
      for (const choice of areaQuestion.choices.filter(choice => !choice.correct)) {
        assert.notEqual(byId.get(choice.id).cmmLevel,level)
      }
    }
  }
})
test('older saves gain new collections when all were selected and preserve narrow focus',() => {
  const state = newGame()
  state.version = 2
  const added = new Set(['cmm','special-ip','sase'])
  state.selected = [...state.selected.filter(id => !added.has(id)),'change']
  for (const {id} of concepts.filter(c => added.has(c.group))) delete state.records[id]
  state.records['change:release'] = {state:'conquered'}
  state.records['laws:dmca'].hits = 1
  state.pending = {ms:1700,question:{...makeQuestion(first,'forward',concepts,deterministic),mode:'battle'}}
  const restored = parseBackup(exportBackup(state))
  assert.deepEqual(restored.selected,collections.map(c => c.id))
  assert.equal(restored.records['cmm:levels'].state,'hunting')
  assert.equal(restored.records['laws:dmca'].hits,1)
  assert.equal(restored.archive['change:release'].state,'conquered')
  assert.equal(restored.pending,null)
  state.selected = ['ports']
  assert.deepEqual(parseBackup(exportBackup(state)).selected,['ports'])
})
test('each study prompt is brief and has one correct answer',() => {
  for (const c of concepts) {
    const pool = concepts.filter(other => other.group === c.group)
    assert.ok(directions(c).length >= 1)
    for (const direction of directions(c)) {
      const q = makeQuestion(c,direction,pool,deterministic)
      assert.equal(q.choices.filter(choice => choice.correct).length,1,q.prompt)
      assert.equal(new Set(q.choices.map(choice => choice.text)).size,q.choices.length,q.prompt)
      assert.ok(q.choices.length >= 2 && q.choices.length <= 4,q.prompt)
      assert.ok(q.choices.every(choice => !choice.id || byId.has(choice.id)),q.prompt)
      assert.ok(q.prompt.length <= 75,q.prompt)
    }
  }
})
test('correct answer positions change when shuffled',() => {
  const a = makeQuestion(first,'forward',concepts,()=>0)
  const b = makeQuestion(first,'forward',concepts,deterministic)
  assert.notEqual(a.choices.findIndex(x => x.correct),b.choices.findIndex(x => x.correct))
})
test('CSF functions and RMF steps test every position and show the full list in feedback',() => {
  for (const [id,expected] of [
    ['nist:csf-functions',['Govern','Identify','Protect','Detect','Respond','Recover']],
    ['nist:rmf-steps',['Prepare','Categorize','Select','Implement','Assess','Authorize','Monitor']],
  ]) {
    const concept = byId.get(id)
    const variants = directions(concept)
    assert.equal(variants.length,expected.length)
    for (const [index,direction] of variants.entries()) {
      const question = makeQuestion(concept,direction,concepts,deterministic)
      const correct = question.choices.find(choice => choice.correct)
      assert.equal(correct.text,expected[index])
      if (index) assert.ok(question.prompt.endsWith(`what follows ${expected[index-1]}?`))
      assert.ok(question.choices.every(choice => expected.includes(choice.text)))
      assert.equal(studyFeedback(question,correct.text).points[0],expected.join(' → '))
    }
  }
})
test('ISO standards are paired in both directions and new concepts preserve prior mastery',() => {
  const ids = ['nist:iso-27001','nist:iso-27002']
  for (const [index,definition] of ['ISMS requirements','Information security control guidance'].entries()) {
    const concept = byId.get(ids[index])
    const forward = makeQuestion(concept,'forward',concepts,deterministic)
    assert.equal(forward.choices.find(choice => choice.correct).text,definition)
    const reverse = makeQuestion(concept,'reverse',concepts,deterministic)
    assert.equal(reverse.choices.find(choice => choice.correct).text,concept.name)
    assert.deepEqual(reverse.choices.map(choice => choice.id).sort(),ids)
  }
  const state = newGame()
  const priorIds = ['nist:csf','nist:800-37']
  for (const id of priorIds) {
    state.records[id].state = 'conquered'
    state.records[id].hits = 2
  }
  const newIds = [...ids,'nist:csf-functions','nist:rmf-steps']
  for (const id of newIds) delete state.records[id]
  const restored = parseBackup(exportBackup(state))
  for (const id of priorIds) assert.equal(restored.records[id].state,'conquered')
  for (const id of newIds) assert.equal(restored.records[id].state,'hunting')
})
test('every Incident Management explanation shows the full sequence',() => {
  const incident = concepts.filter(c => c.group === 'incident')
  const sequence = 'Detection → Response → Mitigation → Reporting → Recovery → Remediation → Lessons Learned'
  assert.equal(incident.length,7)
  for (const concept of incident) {
    for (const direction of directions(concept)) {
      const question = makeQuestion(concept,direction,incident,deterministic)
      const correct = question.choices.find(choice => choice.correct)
      const feedback = studyFeedback(question,correct.text)
      assert.equal(feedback.points[0],sequence)
      assert.ok(feedback.points.length > 1)
    }
  }
})
test('LDAP and LDAPS map to the ports in the attachment',() => {
  const pool = concepts.filter(c => c.group === 'ports')
  for (const [name,port] of [['LDAP','389'],['LDAPS','636']]) {
    const concept = byId.get('ports:'+name.toLowerCase())
    assert.deepEqual(directions(concept),['forward','reverse'])
    const forward = makeQuestion(concept,'forward',pool,deterministic)
    assert.equal(forward.prompt,`Port for ${name}?`)
    assert.equal(forward.choices.find(choice => choice.correct).text,port)
    const reverse = makeQuestion(concept,'reverse',pool,deterministic)
    assert.equal(reverse.prompt,`Service for port ${port}?`)
    assert.equal(reverse.choices.find(choice => choice.correct).text,name)
  }
})
test('the revised notes introduce the new mappings and distinguish California laws',() => {
  for (const [id,expected] of Object.entries({
    'ports:radius-tls':'2083','ports:syslog':'514','ports:secure-syslog':'6514',
    'special-ip:apipa':'169.254.0.0/16','special-ip:loopback':'127.0.0.0/8','special-ip:multicast':'224.0.0.0/4',
    'sase:sase':'SD-WAN + SSE',
  })) {
    const concept = byId.get(id)
    assert.equal(makeQuestion(concept,'forward',concepts,deterministic).choices.find(choice => choice.correct).text,expected)
  }
  assert.equal(makeQuestion(byId.get('iana:well-known'),'boundary',concepts,deterministic).choices.find(c => c.correct).text,'1023')
  assert.equal(makeQuestion(byId.get('sase:sse'),'sse-components',concepts,deterministic).choices.find(c => c.correct).text,
    'ZTNA + CASB + FWaaS + SWG')
  assert.match(makeQuestion(byId.get('privacy:ccpa'),'reverse',concepts,deterministic).prompt,/consumer privacy/)
  assert.match(makeQuestion(byId.get('privacy:caloppa'),'reverse',concepts,deterministic).prompt,/online privacy policy/)
  assert.equal(byId.get('ip-law:loc').name,'U.S. Copyright Office')
  assert.equal(byId.get('laws:dmca').group,'ip-law')
  for (const id of ['ports:smtp','iana:iana','change:change','change:release']) assert.equal(byId.has(id),false)
})
test('old study-bank saves keep progress and replace out-of-date questions',() => {
  const state = newGame()
  answer(state,target(),'correct')
  state.version = 1
  state.records['change:request'] = {state:'conquered'}
  state.pending = {ms:1700,question:{...makeQuestion(first,'forward',concepts,deterministic),mode:'battle'}}
  const reopened = parseBackup(exportBackup(state))
  assert.equal(reopened.version,3)
  assert.equal(reopened.records[first.id].hits,1)
  assert.equal(reopened.archive['change:request'].state,'conquered')
  assert.equal(reopened.records['change:request'],undefined)
  assert.equal(reopened.pending,null)
})
test('capture requires independent consecutive correct attempts and awards 15 extra XP',() => {
  const s = newGame()
  answer(s,target(),'correct')
  answer(s,target(concepts[1]),'incorrect')
  assert.equal(s.records[first.id].hits,1)
  assert.equal(s.records[concepts[1].id].hits,0)
  const result = answer(s,target(),'correct')
  assert.equal(result.earned,25)
  assert.equal(s.records[first.id].state,'captured')
  assert.equal(s.records[first.id].due,13)
})
test('failure resets only its target streak; selectors avoid immediately repeating it',() => {
  const s = newGame()
  answer(s,target(),'correct')
  answer(s,target(),'unknown')
  assert.equal(s.records[first.id].hits,0)
  assert.notEqual(nextQuestion(s,deterministic).id,first.id)
})
test('item focus survives backup and supports a complete capture and escape',() => {
  const state = newGame()
  state.selected = []
  state.selectedItems = ['ports:ldap']
  let q = nextQuestion(state,deterministic)
  assert.equal(q.id,'ports:ldap')
  assert.equal(q.choices.length,4)
  state.pending = {question:q,ms:5000}
  const restored = parseBackup(exportBackup(state))
  assert.deepEqual(restored.selectedItems,['ports:ldap'])
  assert.deepEqual(restored.pending,state.pending)
  answer(restored,q,'correct')
  answer(restored,nextQuestion(restored,deterministic),'correct')
  for (let round=0; round<10; round++) {
    q = nextQuestion(restored,deterministic)
    assert.equal(q.mode,'revision')
    assert.notEqual(q.id,'ports:ldap')
    answer(restored,q,'correct')
  }
  const escape = nextQuestion(restored,deterministic)
  assert.equal(escape.id,'ports:ldap')
  assert.equal(escape.mode,'escape')
  answer(restored,escape,'correct')
  assert.equal(completion(restored),'Focus Conquered')
  assert.equal(nextQuestion(restored,deterministic),null)
})
test('Escape Challenge becomes due after ten intervening rounds and changes direction',() => {
  const s = newGame()
  const r = capture(s)
  for (let i=0; i<9; i++) {
    assert.notEqual(nextQuestion(s,deterministic).id,first.id)
    answerNeutral(s)
  }
  assert.equal(s.round,r.due-1)
  assert.notEqual(nextQuestion(s,deterministic).id,first.id)
  answerNeutral(s)
  const escape = nextQuestion(s,deterministic)
  assert.equal(escape.id,first.id)
  assert.equal(escape.mode,'escape')
  assert.notEqual(escape.direction,r.lastDirection)
  const result = answer(s,escape,'correct')
  assert.equal(result.earned,60)
  assert.equal(r.state,'conquered')
  assert.notEqual(nextQuestion(s,deterministic).id,first.id)
})
test('a failed Escape Challenge resets the concept and deals 20 HP',() => {
  const s = newGame()
  const r = capture(s)
  for (let i=0; i<10; i++) answerNeutral(s)
  const outcome = answer(s,nextQuestion(s),'timeout')
  assert.equal(outcome.escaped,true)
  assert.deepEqual([r.state,r.hits,r.due,r.timeout,s.hp],['hunting',0,null,1,80])
})
test('focus with only captured targets uses neutral revision and returns automatically',() => {
  const s = newGame()
  s.selected = ['private-ip']
  for (const c of concepts.filter(c => c.group === 'private-ip')) capture(s,c)
  const mastery = () => Object.values(s.records).map(({revision,...record}) => record)
  const baseline = [s.hp,s.combo,s.xp,s.bursts,JSON.stringify(mastery())]
  for (let i=0; i<6; i++) answer(s,nextQuestion(s),'incorrect')
  assert.deepEqual([s.hp,s.combo,s.xp,s.bursts,JSON.stringify(mastery())],baseline)
  assert.equal(s.revision.incorrect,6)
  assert.equal(nextQuestion(s).mode,'escape')
})
test('weakness revision looks outside focus and ignores captured concepts',() => {
  const s = newGame()
  answer(s,target(first),'incorrect')
  const second = concepts[1]
  answer(s,target(second),'incorrect')
  capture(s,second)
  s.selected = ['private-ip']
  for (const c of concepts.filter(c => c.group === 'private-ip')) capture(s,c)
  const q = nextQuestion(s,deterministic)
  assert.equal(q.id,first.id)
  answer(s,q,'correct')
  assert.equal(s.records[first.id].revision.correct,1)
  assert.equal(s.records[first.id].correct,0)
  s.settings.cooldown = 'bonus'
  const review = nextQuestion(s,deterministic)
  assert.equal(review.mode,'revision')
  assert.ok(byId.has(review.id))
  assert.notEqual(s.records[review.id].state,'captured')
})
test('five wrong battles cause defeat; revival retains learning and stats',() => {
  const s = newGame()
  capture(s,concepts[1])
  for (let i=0; i<5; i++) {
    answer(s,target(first),'incorrect')
    assert.equal(s.hp,80-i*20)
  }
  assert.equal(s.defeats,1)
  assert.equal(nextQuestion(s),null)
  assert.equal(totals(s).incorrect,5)
  revive(s)
  assert.equal(s.hp,100)
  assert.equal(s.records[concepts[1].id].state,'captured')
  assert.equal(s.defeats,1)
})
test('critical XP and burst cadence extend past combo nine',() => {
  const s = newGame()
  s.round = 30
  const pool = concepts.slice(0,15)
  const combos = []
  for (const [i,c] of pool.entries()) {
    const result = answer(s,target(c),'correct')
    assert.equal(result.earned,i < 2 ? 10 : 20)
    if (result.burst) combos.push(result.burst)
  }
  assert.deepEqual(combos,[3,6,9,12,15])
  assert.equal(s.bursts,5)
  s.settings.bursts = false
  for (const c of concepts.slice(15,18)) answer(s,target(c),'correct')
  assert.equal(s.bursts,5)
})
test('boss HP reaches zero only once the final concept is conquered',() => {
  const s = newGame()
  s.selected = ['private-ip']
  const pool = concepts.filter(c => c.group === 'private-ip')
  for (const c of pool) capture(s,c)
  s.hp = 20
  assert.equal(monsterHP(s,'private-ip'),34)
  for (let i=0; i<10; i++) answerNeutral(s)
  for (let i=0; i<3; i++) {
    const result = answer(s,nextQuestion(s),'correct')
    assert.equal(Boolean(result.boss),i === 2)
  }
  assert.equal(monsterHP(s,'private-ip'),0)
  assert.equal(s.hp,100)
  assert.equal(completion(s),'Focus Conquered')
  for (const r of Object.values(s.records)) r.state = 'conquered'
  assert.equal(completion(s),'Campaign Conquered')
})
test('default settings, focus filtering and progress preservation',() => {
  const s = newGame()
  assert.equal(s.settings.timer,false)
  assert.equal(s.settings.distractors,false)
  assert.equal(s.settings.cooldown,'weakness')
  answer(s,target(),'correct')
  const prior = exportBackup(s)
  s.selected = ['private-ip']
  const q = nextQuestion(s)
  assert.ok(q.id.startsWith('private-ip:'))
  assert.ok(q.choices.every(c => !c.id || c.id.startsWith('private-ip:')))
  s.selected = collections.map(c => c.id)
  assert.equal(exportBackup(s),prior)
})
test('timer freezes across pause and invokes expiration only once',() => {
  let now = 0
  let expired = 0
  const timer = createTimer(() => expired++,() => now)
  timer.resume()
  now = 1730
  assert.equal(timer.pause(),3270)
  now = 18000
  assert.equal(timer.tick(),3270)
  timer.resume()
  timer.resume()
  now = 21269
  assert.equal(timer.tick(),1)
  now++
  assert.equal(timer.tick(),0)
  timer.resume()
  assert.equal(timer.tick(),0)
  assert.equal(expired,1)
})
test('backup round trip, local persistence and rejection of invalid files',() => {
  const s = newGame()
  capture(s)
  s.pending = {question:nextQuestion(s,deterministic),ms:2103}
  const copy = parseBackup(exportBackup(s))
  assert.equal(exportBackup(copy),exportBackup(s))
  const items = new Map()
  const storage = {getItem:key => items.get(key),setItem:(key,value) => items.set(key,value)}
  assert.ok(save(s,storage))
  assert.equal(exportBackup(load(storage)),exportBackup(s))
  for (const invalid of ['[]','{','{"version":1,"records":{}}','{"version":16,"records":{"telnet":3}}']) {
    assert.throws(() => parseBackup(invalid))
  }
  s.records[first.id].correct = -1
  assert.throws(() => parseBackup(exportBackup(s)))
})
test('old named records migrate, unknown names archive, and unmatched concepts start hunting',() => {
  const state = parseBackup(JSON.stringify({version:'v15',round:20,progress:{
    'telnet':{level:2,ever:true,to:1},'smtp':{level:1,due:29},
    'deleted concept':{level:2},'4':{level:2},
  }}))
  assert.equal(state.records['ports:telnet'].state,'conquered')
  assert.equal(state.records['ports:telnet'].timeout,1)
  assert.equal(state.archive.smtp.due,29)
  assert.equal(state.records['ports:dns'].state,'hunting')
  assert.ok(state.archive['deleted concept'])
  assert.ok(state.archive[4])
})
