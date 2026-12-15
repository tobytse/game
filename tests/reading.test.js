import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {characters} from '../src/kids/characters.js'
import {bank,finishHelp,grade,newReader,progress,selectMonster,stars,startRound} from '../src/kids/round.js'
import {monsters} from '../src/kids/monsters.js'
import {soundsFor} from '../src/kids/voice.js'

test('the reading bank covers all 275 supplied characters with matching examples',() => {
  const targets = [
    '都呢吃很好嗎來骨頭請小狗為什麼不肯客得蘿蔔橙一二三四五六七八九十百千萬和了魚蟲他們白兔東西說青冬紙到花貓媽爸姐',
    '妹哥弟爺嫲公婆是吹亂朵帆船玩天空秋做個斑馬片子香蕉留給飛機芒果泡高亮蘋薯哎喲收起海牀頑皮痛猴貪獅兒黃葉太陽糖送',
    '森林樹帶餓誰肚牛叫羊在哇喵吱上學信詞汽水過鹿快餅乾分哞鳥汪咩束跑出跟最後老虎髮我你梨月球氣風車兩沒有安隻雨傘山',
    '火電雷藍綠紅黑紫彩虹沙石門田中人口手足目大多少下左右日土木地幾前它可入拉推的世要就又會能這那哪愛再姓名坐立走耳',
    '禾雪雲春夏師校同看聽跳喝書年飯奶茶鼻嘴身眼巴士草開關裏外慢男女星早午晚熱冷回忙放拿進燕蝴蝶鷗池塘蜻蜓叢鷹蜂巢蜜',
  ].join('')
  assert.equal(characters.length,275)
  assert.deepEqual(new Set(bank.keys()),new Set(targets))
  for (const {char,sound,word,reading} of characters) {
    const syllables = reading.split(' ')
    assert.equal(syllables.length,word.length,word)
    assert.ok(syllables.some((part,index) => word[index] === char && part === sound),word)
  }
})

test('each correction has complete audio coverage including the example and repeated target',() => {
  const clips = JSON.parse(readFileSync(new URL('../public/kids/cantonese.json',import.meta.url),'utf8'))
  assert.deepEqual(soundsFor(bank.get('狗')),['gau2','siu2','gau2','ge3','gau2'])
  for (const key of new Set(characters.flatMap(soundsFor))) {
    const [start,duration] = clips[key] ?? []
    assert.ok(Number.isFinite(start) && start >= 0 && Number.isFinite(duration) && duration > 0,key)
  }
})

test('help prevents double grading and schedules exactly one retry after two other characters',() => {
  const reader = newReader()
  startRound(reader)
  const {items,queue} = reader.round
  const missed = items[0]
  grade(reader,false)
  grade(reader,true)
  grade(reader,false)
  assert.equal(reader.records[missed].misses,1)
  assert.equal(stars(reader),0)
  finishHelp(reader)
  assert.deepEqual(queue.slice(0,3),[items[1],items[2],missed])
  grade(reader,true)
  grade(reader,true)
  grade(reader,false)
  finishHelp(reader)
  assert.deepEqual(queue,items.slice(3))
  assert.equal(stars(reader),2)
  startRound(reader)
  assert.equal(reader.round.queue[0],missed)
})

test('a one-character focus stays in scope and tracks mastery and later misses',() => {
  const reader = newReader()
  reader.focus = ['貓']
  for (const level of ['known','known','mastered']) {
    startRound(reader)
    assert.deepEqual(reader.round.queue,['貓'])
    grade(reader,true)
    grade(reader,true)
    assert.equal(progress(reader.records['貓']),level)
  }
  startRound(reader)
  grade(reader,false)
  finishHelp(reader)
  assert.equal(progress(reader.records['貓']),'practice')
  assert.deepEqual(reader.round.queue,[])
  assert.equal(stars(reader),3)
})

test('monsters unlock permanently at their milestones, including stars outside the current focus',() => {
  const reader = newReader()
  reader.focus = ['狗']
  reader.records.貓 = {hits:0,streak:0,misses:1,last:1}
  startRound(reader)
  assert.equal(reader.monster,'dragon')
  assert.equal(selectMonster(reader,'unknown'),false)
  assert.deepEqual(monsters.map(item => item.stars),[0,5,10,20,35,50,75,100,150])
  for (const next of monsters.slice(1)) {
    const previous = reader.monster
    reader.records.貓.hits = next.stars-1
    assert.equal(selectMonster(reader,next.id),false)
    assert.equal(reader.monster,previous)
    reader.records.貓.hits++
    assert.equal(selectMonster(reader,next.id),true)
    assert.equal(selectMonster(reader,previous),true)
    assert.equal(selectMonster(reader,next.id),true)
    assert.equal(stars(reader),next.stars)
    assert.deepEqual(reader.round.queue,['狗'])
  }
})
