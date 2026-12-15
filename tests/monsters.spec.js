import {test,expect} from '@playwright/test'

test.use({reducedMotion:'reduce'})

async function openExistingReader(page,hits) {
  await page.addInitScript(hits => {
    const key = 'panda-reading-v1'
    if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify({
      focus:['狗'],length:5,cheers:false,round:null,
      records:{狗:{hits,streak:hits,misses:0,last:100}},
    }))
  },hits)
  await page.goto('/game/kids/')
  await expect(page.locator('#score')).toHaveText(String(hits))
}

test('the fifth star unlocks a monster, and switching preserves stars and the finished round',async ({page}) => {
  await openExistingReader(page,4)
  const game = page.locator('#game')
  const dragon = page.locator('#panel [data-monster-id="dragon"]')
  const sprout = page.locator('#panel [data-monster-id="sprout"]')
  await page.locator('#monsters').tap()
  await expect(page.locator('#panel [data-monster-id]')).toHaveCount(9)
  await expect(dragon).toHaveAttribute('aria-pressed','true')
  await expect(sprout).toBeDisabled()
  await page.locator('#close').tap()
  await page.locator('#correct').tap()
  await page.locator('#equip-new').tap()
  await expect(game).toHaveAttribute('data-monster','sprout')
  await page.reload()
  await expect(game).toHaveAttribute('data-monster','sprout')
  await expect(game).toHaveAttribute('data-mode','done')
  await page.locator('#monsters').tap()
  await expect(sprout).toHaveAttribute('aria-pressed','true')
  await dragon.tap()
  await expect(game).toHaveAttribute('data-monster','dragon')
  await expect(game).toHaveAttribute('data-mode','done')
  await expect(page.locator('#score')).toHaveText('5')
})

test('past stars unlock the full collection without WebGL and help leaves stars unchanged',async ({page}) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      return type.includes('webgl') ? null : getContext.call(this,type,...args)
    }
  })
  await openExistingReader(page,275)
  await expect(page.locator('#game')).toHaveClass(/flat/)
  await page.locator('#monsters').tap()
  await expect(page.locator('#panel [data-monster-id]:enabled')).toHaveCount(9)
  await page.locator('#panel [data-monster-id="unicorn"]').tap()
  await expect(page.locator('#game')).toHaveAttribute('data-monster','unicorn')
  await page.locator('#help').tap()
  await expect(page.locator('#example')).toHaveText('小狗')
  await expect(page.locator('#score')).toHaveText('275')
})
