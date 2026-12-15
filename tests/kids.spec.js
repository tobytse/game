import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'

const clips = JSON.parse(readFileSync(new URL('../public/kids/cantonese.json',import.meta.url),'utf8'))
const button = (page,name) => page.getByRole('button',{name,exact:true})

test('a silent reading prompt offers the recorded Cantonese correction and replay offline',async ({page,context}) => {
  await page.addInitScript(() => {
    window.spoken = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function(when,offset,duration) {
      start.call(this,when,offset,duration)
      if (this.buffer) window.spoken.push([offset,duration])
    }
  })
  const spoken = () => page.evaluate(() => window.spoken)
  await page.goto('/game/kids/')
  await expect(page.locator('#character')).toHaveText('狗')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))
    }
  })
  expect(await spoken()).toEqual([])
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('#character')).toHaveText('狗')
  await expect(page.locator('.actors canvas[data-engine]')).toBeVisible()
  await expect(page.locator('#example')).toBeHidden()
  expect(await spoken()).toEqual([])
  await button(page,'唔識讀').tap()
  await expect(page.locator('#example')).toHaveText('小狗')
  const correction = ['gau2','siu2','gau2','ge3','gau2'].map(sound => clips[sound])
  await expect.poll(spoken).toEqual(correction)
  await button(page,'再聽一次').tap()
  await expect.poll(spoken).toEqual([...correction,...correction])
  await expect(page.locator('#score')).toHaveText('0')
  await button(page,'下一個').tap()
  await expect(page.locator('#character')).not.toHaveText('狗')
  await button(page,'字庫與進度').tap()
  await expect(page.locator('#stats')).toContainText('要重溫 1')
})

test('parents can select a single character and retain its progress across reloads',async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/game/kids/')
  await button(page,'字庫與進度').tap()
  await button(page,'清除選擇').tap()
  await expect(button(page,'開始練習')).toBeDisabled()
  await page.getByRole('button',{name:/小動物/}).tap()
  await page.getByRole('checkbox',{name:'貓',exact:true}).check()
  await expect(page.locator('#selection')).toHaveText('已選 1 / 275 字')
  await button(page,'開始練習').tap()
  await expect(page.locator('#character')).toHaveText('貓')
  await button(page,'識讀').tap()
  await expect(page.locator('#score')).toHaveText('1')
  await expect(page.locator('#summary')).toContainText('讀啱 1 / 1 個字')
  await page.reload()
  await expect(page.locator('#score')).toHaveText('1')
  await button(page,'字庫與進度').tap()
  await expect(page.locator('#stats')).toContainText('識讀 1')
  await expect(page.locator('[data-char="貓"]')).toBeChecked()
  await expect(page.locator('[data-char="狗"]')).not.toBeChecked()
})

test('resetting reading progress requires confirmation and keeps settings and the other game',async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  const settings = {focus:['貓'],length:10,cheers:false}
  const original = {
    ...settings,monster:'sprout',
    records:{狗:{hits:5,misses:0,streak:5,last:100},貓:{hits:0,misses:1,streak:0,last:200}},
    round:{items:['貓'],queue:['貓'],correct:[],missed:[],help:true},
  }
  await page.addInitScript(reader => {
    if (localStorage.getItem('panda-reading-v1')) return
    localStorage.setItem('panda-reading-v1',JSON.stringify(reader))
    localStorage.setItem('memory-knight-v1','untouched')
  },original)
  const saved = () => page.evaluate(() => ({
    reader:JSON.parse(localStorage.getItem('panda-reading-v1')),
    knight:localStorage.getItem('memory-knight-v1'),
  }))
  await page.goto('/game/kids/')
  await expect(page.locator('#score')).toHaveText('5')
  await page.locator('#settings').tap()
  await page.locator('#reset-progress').tap()
  await page.locator('#cancel-reset').tap()
  await expect(page.locator('#preferences')).toBeVisible()
  expect(await saved()).toEqual({reader:original,knight:'untouched'})

  await page.locator('#reset-progress').tap()
  await page.locator('#confirm-reset').tap()
  const checkReset = async () => {
    await expect(page.locator('#score')).toHaveText('0')
    await expect(page.locator('#game')).toHaveAttribute('data-monster','dragon')
    await expect(page.locator('#game')).toHaveAttribute('data-mode','ask')
    expect(await saved()).toEqual({knight:'untouched',reader:{
      ...settings,monster:'dragon',records:{},round:{...original.round,help:false},
    }})
  }
  await checkReset()
  await page.reload()
  await checkReset()
})
