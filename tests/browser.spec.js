import {test,expect,devices} from '@playwright/test'
import {newGame} from '../src/learning-engine.js'
import {byId,makeQuestion} from '../src/questions.js'

const key = 'memory-knight-v1'
const start = page => page.getByRole('button',{name:'Start Battle',exact:true}).last().click()
const setting = (page,label) => page.getByLabel(label,{exact:true})
const read = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)),key)
async function choose(page,correct) {
  const {pending} = await read(page)
  const index = pending.question.choices.findIndex(c => Boolean(c.correct) === correct)
  await page.locator(`[data-answer="${index}"]`).click()
}
async function settings(page) { await page.getByRole('button',{name:'Settings',exact:true}).click() }
async function close(page) { await page.getByRole('button',{name:'Close',exact:true}).click() }

test('small mobile layout, real canvas rendering, persistence and focus switching',async ({page}) => {
  const errors = []
  page.on('pageerror',error => errors.push(error.message))
  await page.goto('/game/')
  await expect(page.locator('#fps')).toHaveText(/\d+ FPS/)
  await expect(page.locator('#arena')).not.toHaveClass(/flat/)
  expect(await page.locator('#arena').evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(49)
  expect(await page.locator('.top').evaluate(el => el.getBoundingClientRect().height)).toBeLessThanOrEqual(49)
  expect(await page.locator('#settings').evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
  await start(page)
  await expect(page.locator('.timer')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await choose(page,true)
  await expect(page.getByText('Correct',{exact:true})).toBeVisible()
  await expect(page.getByRole('button',{name:'Review Distractors'})).toHaveCount(0)
  await expect(page.locator('#xp')).toHaveText('10')
  await page.reload()
  await expect(page.locator('#xp')).toHaveText('10')
  await settings(page)
  await page.getByRole('button',{name:'Focus Collection',exact:true}).click()
  await page.getByRole('button',{name:'Clear Selection'}).click()
  await page.locator('[data-focus="private-ip"]').check()
  await close(page)
  await page.getByRole('button',{name:/Start Battle|Resume Battle/}).last().click()
  expect((await read(page)).pending.question.id).toMatch(/^private-ip:/)
  await expect(page.locator('#xp')).toHaveText('10')
  expect(errors).toEqual([])
})
test('the next correct answer triggers a recovery hug and transfers enemy HP',async ({page}) => {
  const state = newGame()
  state.selected = ['ports']
  state.settings.arena = false
  await page.addInitScript(({key,data}) => localStorage.setItem(key,data),{key,data:JSON.stringify(state)})
  await page.goto('/game/')
  await start(page)
  await choose(page,false)
  await expect(page.locator('#knight-hp')).toHaveText('80 HP')
  await expect(page.locator('#enemy-hp')).toHaveText('100 HP')
  await page.getByRole('button',{name:'Next',exact:true}).click()
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now()+500))
  const {pending} = await read(page)
  const correctIndex = pending.question.choices.findIndex(choice => choice.correct)
  await page.locator(`[data-answer="${correctIndex}"]`).evaluate(button => button.click())
  await expect(page.locator('#arena')).toHaveAttribute('data-move','hug')
  await expect(page.locator('#knight-hp')).toHaveText('100 HP')
  await expect(page.locator('#enemy-hp')).toHaveText('79 HP')
  await expect(page.getByText('Recovery Hug · Panda +20 HP · Enemy −20 HP',{exact:false})).toBeVisible()
  const effect = page.locator('.hug-effect')
  await expect(effect).toHaveText('Ju~')
  await page.clock.runFor(299)
  await expect(effect).toBeHidden()
  await page.clock.runFor(1)
  await expect(effect).toBeVisible()
  await page.clock.runFor(499)
  await expect(effect).toBeVisible()
  await page.clock.runFor(1)
  await expect(effect).toBeHidden()
})
test('the second panda joins blade and nugget attacks without changing XP or HP',async ({page}) => {
  const state = newGame()
  state.selected = ['ports']
  state.settings.arena = false
  state.settings.bursts = false
  await page.addInitScript(({key,data}) => localStorage.setItem(key,data),{key,data:JSON.stringify(state)})
  await page.goto('/game/')
  await start(page)
  const arena = page.locator('#arena')
  const partner = arena.locator('.flat-partner')
  await expect(partner).toBeVisible()
  for (const attack of ['blade','nugget','blade']) {
    await choose(page,true)
    await expect(arena).toHaveAttribute('data-attack',attack)
    await expect(partner).toHaveCSS('animation-name','partner-slide')
    await expect(page.getByText('Correct',{exact:true})).toBeVisible()
    await page.getByRole('button',{name:'Next',exact:true}).click()
    await expect(arena).not.toHaveAttribute('data-attack',/./)
    await expect(partner).toHaveCSS('animation-name','none')
  }
  await expect(page.locator('#knight-hp')).toHaveText('100 HP')
  await expect(page.locator('#xp')).toHaveText('40')
})
test('switching collections transitions the monster while the next question is ready',async ({page}) => {
  const state = newGame()
  const concept = byId.get('ports:ldap')
  state.selected = ['ports','private-ip']
  for (const [id,record] of Object.entries(state.records)) {
    if (id.startsWith('ports:')) record.last = 0
  }
  state.pending = {question:{...makeQuestion(concept,'forward',[concept,byId.get('ports:ldaps')]),mode:'battle'},ms:5000}
  await page.addInitScript(({key,data}) => localStorage.setItem(key,data),{key,data:JSON.stringify(state)})
  await page.goto('/game/')
  await page.getByRole('button',{name:'Resume Battle',exact:true}).click()
  await choose(page,true)
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now()+500))
  await page.locator('#next').evaluate(button => button.click())
  const arena = page.locator('#arena')
  await expect(arena).toHaveAttribute('data-monster-swap','')
  await expect(page.locator('#enemy-name')).toHaveText('Private IP addresses')
  const {pending} = await read(page)
  await expect(page.getByRole('heading',{name:pending.question.prompt,exact:true})).toBeVisible()
  await page.clock.runFor(440)
  await expect(arena).not.toHaveAttribute('data-monster-swap','')
})
test('Hunting groups concepts by collection and counts only what is left',async ({page}) => {
  const state = newGame()
  state.settings.arena = false
  Object.assign(state.records['ports:telnet'],{state:'captured',hits:2,due:10})
  Object.assign(state.records['special-ip:loopback'],{state:'conquered',hits:2})
  state.records['special-ip:apipa'].hits = 1
  await page.addInitScript(({key,data}) => localStorage.setItem(key,data),{key,data:JSON.stringify(state)})
  await page.goto('/game/')
  await settings(page)
  await page.getByRole('button',{name:'Hunting Collection',exact:true}).click()
  const ports = page.getByRole('region',{name:'Network ports',exact:true})
  const addresses = page.getByRole('region',{name:'Special-purpose IP addresses',exact:true})
  await expect(ports.getByText('25 left',{exact:true})).toBeVisible()
  await expect(ports.getByText('Secure Syslog',{exact:true})).toBeVisible()
  await expect(ports.getByText('Telnet',{exact:true})).toHaveCount(0)
  await expect(addresses.getByText('2 left',{exact:true})).toBeVisible()
  await expect(addresses.getByText('Loopback',{exact:true})).toHaveCount(0)
  await expect(addresses.getByRole('listitem').filter({hasText:'APIPA'})).toContainText('1/2 hits')
})
test('Focus mixes whole collections and individual items, and Settings shows the version',async ({page}) => {
  await page.goto('/game/')
  await settings(page)
  await expect(page.locator('#app-version')).toHaveText(/^\d{4}\.\d{8}$/)
  await page.getByRole('button',{name:'Focus Collection',exact:true}).click()
  await page.getByRole('button',{name:'Clear Selection',exact:true}).click()
  await page.locator('summary[aria-label="Choose items in Network ports"]').click()
  await page.getByRole('checkbox',{name:'LDAP',exact:true}).check()
  const portGroup = page.locator('[data-focus="ports"]')
  await expect(portGroup).toHaveJSProperty('indeterminate',true)
  await page.locator('[data-focus="private-ip"]').check()
  await expect(page.locator('#focus-summary')).toHaveText('4 of 159 items selected')
  expect((await read(page)).selected).toEqual(['private-ip'])
  expect((await read(page)).selectedItems).toEqual(['ports:ldap'])
  await page.locator('[data-focus="private-ip"]').uncheck()
  await close(page)
  await page.getByRole('button',{name:'Resume Battle',exact:true}).click()
  expect((await read(page)).pending.question.id).toBe('ports:ldap')
  await page.reload()
  await page.getByRole('button',{name:'Resume Battle',exact:true}).click()
  expect((await read(page)).pending.question.id).toBe('ports:ldap')
})
test('correct and incorrect answers reveal key points immediately',async ({browser}) => {
  const state = newGame()
  state.settings.arena = false
  const target = byId.get('ports:dhcp')
  const distractor = byId.get('ports:ldap')
  const q = {...makeQuestion(target,'forward',[target,distractor],() => .999),mode:'battle'}
  state.pending = {question:q,ms:5000}
  for (const correct of [true,false]) {
    const context = await browser.newContext({...devices['iPhone 13 Mini'],viewport:{width:320,height:568}})
    try {
      const page = await context.newPage()
      await page.addInitScript(({key,data}) => localStorage.setItem(key,data),{key,data:JSON.stringify(state)})
      await page.goto('http://localhost:3000/game/')
      await page.getByRole('button',{name:'Resume Battle',exact:true}).tap()
      await choose(page,correct)
      await expect(page.getByRole('heading',{name:'Key points'})).toBeVisible()
      await expect(page.locator('.feedback-points li')).toHaveCount(2)
      await expect(page.locator('.feedback-points')).toContainText('UDP 67 is the server port. UDP 68 is the client port.')
      await expect(page.locator('.feedback-source')).toContainText('Official Study Guide')
      if (correct) {
        await expect(page.locator('.feedback-choice')).toHaveCount(0)
      } else {
        await expect(page.locator('.feedback-choice')).toContainText('You chose 389')
        await expect(page.locator('.feedback-choice')).toContainText('LDAP')
      }
      await expect(page.getByRole('button',{name:'Next',exact:true})).toBeInViewport()
    } finally {
      await context.close()
    }
  }
})
test('the header music toggle syncs with settings and keeps the current round active',async ({page}) => {
  await page.goto('/game/')
  await start(page)
  const music = page.getByRole('button',{name:'Background music',exact:true})
  const {round,pending} = await read(page)
  await expect(page.getByRole('button',{name:'Pause',exact:true})).toHaveCount(0)
  await expect(music).toHaveAttribute('aria-pressed','true')
  await music.click()
  await expect(music).toHaveAttribute('aria-pressed','false')
  await expect(page.getByRole('heading',{name:pending.question.prompt,exact:true})).toBeVisible()
  expect(await read(page)).toMatchObject({round,pending,settings:{music:false,effects:true}})
  await page.reload()
  await expect(music).toHaveAttribute('aria-pressed','false')
  await settings(page)
  const musicSetting = page.getByRole('checkbox',{name:'Background music',exact:true})
  await expect(musicSetting).not.toBeChecked()
  await musicSetting.check()
  await close(page)
  await expect(music).toHaveAttribute('aria-pressed','true')
})
test('keyboard pause and settings freeze a five-second timer; timeout scores exactly once',async ({page}) => {
  await page.clock.install()
  await page.goto('/game/')
  await settings(page)
  await setting(page,'Five-second timer').check()
  await close(page)
  await start(page)
  await page.clock.runFor(1220)
  await page.keyboard.press('p')
  await expect(page.getByRole('heading',{name:'Paused'})).toBeVisible()
  const before = (await read(page)).pending
  expect(before.ms).toBeGreaterThan(0)
  expect(before.ms).toBeLessThan(4100)
  await page.clock.fastForward(9000)
  await settings(page)
  await page.clock.fastForward(9000)
  await close(page)
  await page.getByRole('button',{name:'Resume Battle'}).click()
  expect((await read(page)).pending.question).toEqual(before.question)
  await page.clock.fastForward(before.ms + 300)
  await expect(page.getByText('Time expired',{exact:true})).toBeVisible()
  await page.clock.fastForward(9000)
  const after = await read(page)
  expect(after.hp).toBe(80)
  expect(after.round).toBe(1)
  expect(after.records[before.question.id].timeout).toBe(1)
})
test('combo blocks answers, then shows explanation and collectible distractors',async ({page}) => {
  await page.goto('/game/')
  await settings(page)
  await setting(page,'Review distractors').check()
  await close(page)
  await start(page)
  for (let i=0; i<2; i++) {
    await choose(page,true)
    await page.getByRole('button',{name:'Next',exact:true}).click()
  }
  const now = new Date()
  await page.clock.install({time:now})
  await page.clock.pauseAt(new Date(+now+1000))
  const {pending} = await read(page)
  const correct = pending.question.choices.findIndex(choice => choice.correct)
  await page.locator(`[data-answer="${correct}"]`).evaluate(button => button.click())
  const tripleStrike = page.getByText('Triple Strike',{exact:true})
  await expect(tripleStrike).toBeVisible()
  const art = page.locator('#cinematic .counterstrike-art')
  await expect(art).toBeVisible()
  await expect.poll(() => art.evaluate(image => image.naturalWidth)).toBeGreaterThan(0)
  await expect(page.locator('#stage')).toHaveAttribute('inert','')
  await expect(page.locator('#cinematic .slash')).toHaveCSS('animation-duration','0.75s')
  const cinematic = page.locator('#cinematic')
  expect(await cinematic.evaluate(panel => getComputedStyle(panel,'::after').animationName)).toBe('counterstrike-flash')
  await page.emulateMedia({reducedMotion:'reduce'})
  expect(await cinematic.evaluate(panel => getComputedStyle(panel,'::after').content)).toBe('none')
  await page.clock.runFor(749)
  await expect(tripleStrike).toBeVisible()
  await page.clock.runFor(1)
  await expect(tripleStrike).toBeHidden()
  await page.clock.resume()
  await expect(page.locator('#xp')).toHaveText('40')
  await page.getByRole('button',{name:'Review Distractors'}).click()
  await page.locator('[data-crystal]').first().click()
  await expect(page.getByText('◆ Memory Crystal',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Back to Crystals'}).click()
  await expect(page.locator('[data-crystal]').first()).toContainText('✓')
  expect((await read(page)).round).toBe(3)
})
test('game remains playable with missing 3D and audio',async ({page}) => {
  await page.addInitScript(() => {
    const previous = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      return type.includes('webgl') ? null : previous.call(this,type,...args)
    }
    window.AudioContext = class { constructor() { throw new Error('Unavailable') } }
  })
  await page.goto('/game/')
  await expect(page.locator('#fps')).toHaveText('2D')
  await start(page)
  for (let i=0; i<5; i++) {
    await choose(page,false)
    if (i < 4) await page.getByRole('button',{name:'Next',exact:true}).click()
  }
  await expect(page.getByText('Game Over',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Revive & Retry'}).click()
  expect((await read(page)).hp).toBe(100)
  expect((await read(page)).defeats).toBe(1)
})
test('production /game/ path loads offline after initial cache and resumes saved question',async ({page,context}) => {
  await page.goto('/game/')
  await expect(page.locator('link[rel=manifest]')).toHaveAttribute('href','./manifest.webmanifest')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))
    }
  })
  await start(page)
  const prior = (await read(page)).pending.question
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading',{name:'Paused'})).toBeVisible()
  await page.getByRole('button',{name:'Resume Battle'}).click()
  expect((await read(page)).pending.question).toEqual(prior)
  await choose(page,true)
  await expect(page.getByRole('button',{name:'Next'})).toBeVisible()
})
test('Flash Card Mode combines collections and individual cards, and preserves a paused challenge',async ({browser}) => {
  const context = await browser.newContext({...devices['iPhone 13 Mini'],viewport:{width:320,height:568}})
  try {
    const page = await context.newPage()
    await page.goto('http://localhost:3000/game/')
    await start(page)
    const before = await read(page)
    await settings(page)
    await page.getByRole('button',{name:'Flash Card Mode',exact:true}).click()
    const controls = page.getByRole('navigation',{name:'Flash card controls'})
    const chooseCards = controls.getByRole('button',{name:'Choose Cards'})
    await chooseCards.click()
    const picker = page.getByRole('dialog',{name:'Flash Card Focus'})
    await expect(picker.getByRole('button',{name:'Done'})).toBeInViewport()
    await picker.getByRole('button',{name:'Clear Selection'}).click()
    const privateGroup = picker.getByRole('checkbox',{name:'Select all Private IP addresses items'})
    await privateGroup.check()
    await picker.locator('summary[aria-label="Choose items in Network ports"]').click()
    await picker.getByRole('checkbox',{name:'LDAP',exact:true}).check()
    await expect(picker.locator('[data-focus="ports"]')).toHaveJSProperty('indeterminate',true)
    await expect(picker.locator('#focus-summary')).toHaveText('4 of 159 items selected')
    await picker.getByRole('button',{name:'Done'}).click()
    await expect(page.locator('.flash-count')).toHaveText('4 cards per set · 4 selected')
    await controls.getByRole('button',{name:'Start Set'}).click()
    const mixed = (await read(page)).flash.session.cards.map(card => card.id)
    expect(mixed).toContain('ports:ldap')
    expect(mixed.filter(id => id.startsWith('private-ip:'))).toHaveLength(3)
    await controls.getByRole('button',{name:'Deck',exact:true}).click()
    await chooseCards.click()
    await privateGroup.uncheck()
    await picker.getByRole('button',{name:'Done'}).click()
    await expect(controls.getByRole('button',{name:'Start Set'})).toBeInViewport()
    await controls.getByRole('button',{name:'Start Set'}).click()
    const prompt = await page.locator('#flash-heading').textContent()
    await controls.getByRole('button',{name:'Show Answer'}).click()
    await expect(page.locator('.flash-answer')).toContainText(/389|LDAP/)
    await expect(page.locator('#arena')).toHaveAttribute('data-move','study-flip')
    await expect(controls.getByRole('button',{name:'Again',exact:true})).toBeInViewport()
    await page.reload()
    await expect(page.locator('#flash-heading')).toHaveText(prompt)
    await expect(page.locator('.flash-answer')).toBeVisible()
    await controls.getByRole('button',{name:'Again',exact:true}).click()
    await expect(page.locator('#arena')).toHaveAttribute('data-move','study-again')
    await expect(page.locator('#flash-heading')).toHaveText(prompt)
    await controls.getByRole('button',{name:'Show Answer'}).click()
    await controls.getByRole('button',{name:'Got It'}).click()
    await expect(page.getByRole('heading',{name:'1 card learned'})).toBeVisible()
    await expect(page.locator('#arena')).toHaveAttribute('data-move','study-done')
    await expect(controls.getByRole('button',{name:'Review Again Cards'})).toBeVisible()
    expect(await read(page)).toMatchObject({
      round:before.round,xp:before.xp,hp:before.hp,records:before.records,selected:before.selected,selectedItems:before.selectedItems,
      flash:{selection:['ports:ldap']},
    })
    await controls.getByRole('button',{name:'Challenge Mode'}).click()
    await page.getByRole('button',{name:'Resume Battle'}).click()
    expect((await read(page)).pending.question).toEqual(before.pending.question)
  } finally {
    await context.close()
  }
})
test('JSON export and import restore progress, and invalid uploads are rejected',async ({page}) => {
  await page.goto('/game/')
  await start(page)
  await choose(page,true)
  await settings(page)
  const exported = page.waitForEvent('download')
  await page.getByRole('button',{name:'Export JSON'}).click()
  const path = await (await exported).path()
  await page.locator('#backup-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')})
  await expect(page.locator('#backup-status')).toContainText('Backup rejected')
  expect((await read(page)).xp).toBe(10)
  page.once('dialog',dialog => dialog.accept())
  await page.getByRole('button',{name:'Reset Progress'}).click()
  expect((await read(page)).xp).toBe(0)
  page.once('dialog',dialog => dialog.accept())
  await page.locator('#backup-file').setInputFiles(path)
  await expect(page.locator('#backup-status')).toHaveText('Backup imported.')
  expect((await read(page)).xp).toBe(10)
})

test('answer columns and controls fit narrow, standard, and landscape phone screens',async ({browser}) => {
  const state = newGame()
  state.settings.arena = false
  // Generate four authentic medium-length alternatives from the current notes.
  const target = byId.get('laws:hipaa')
  const pool = ['hipaa','coppa','dmca','ecpa'].map(key => byId.get('laws:'+key))
  state.pending = {ms:5000,question:{...makeQuestion(target,'forward',pool,() => .999),mode:'battle'}}
  for (const [width,height,columns] of [[320,568,1],[390,844,1],[414,896,2],[844,390,2]]) {
    const context = await browser.newContext({...devices['iPhone 13 Mini'],viewport:{width,height}})
    try {
      const page = await context.newPage()
      await page.addInitScript(data => localStorage.setItem('memory-knight-v1',data),JSON.stringify(state))
      await page.goto('http://localhost:3000/game/')
      await page.getByRole('button',{name:'Resume Battle',exact:true}).tap()
      const answers = page.locator('.answers')
      const layout = await answers.evaluate(node => {
        const cells = [...node.querySelectorAll('.answer')].map(el => el.getBoundingClientRect())
        return {
          width:document.documentElement.scrollWidth,
          columns:new Set(cells.map(cell => cell.left)).size,
          bottom:document.querySelector('#unknown').getBoundingClientRect().bottom,
          minimumTapHeight:Math.min(...cells.map(cell => cell.height)),
        }
      })
      expect(layout.width).toBe(width)
      expect(layout.columns).toBe(columns)
      expect(layout.bottom).toBeLessThanOrEqual(height)
      expect(layout.minimumTapHeight).toBeGreaterThanOrEqual(44)
      if (width === 390) {
        const framesize = () => page.locator('#arena').evaluate(el => el.getBoundingClientRect().height)
        await expect.poll(framesize).toBeGreaterThan(180)
        const tallArena = await framesize()
        await page.setViewportSize({width,height:540})
        await expect.poll(framesize).toBeLessThan(tallArena)
        expect(await page.locator('#unknown').evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(540)
      }
      await page.locator('[data-answer]').first().tap()
      await expect(page.locator('.feedback')).toBeVisible()
    } finally {
      await context.close()
    }
  }
})
