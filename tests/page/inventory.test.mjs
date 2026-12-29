import test from 'node:test'
import assert from 'node:assert/strict'
import { openSite } from '../helpers/game-page.mjs'
import { visit, revisit } from '../helpers/site.mjs'

const seed = (page) => page.addInitScript(() => {
  const key = 'hermretro.world404.camp.v2'
  const found = ['item:fork', 'gear:handheld', 'item:flag']
  if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ country: { found } }))
})

const step = (page) => page.evaluate(() => window.advance(100))
const hand = (page) => page.locator('[data-key="tool"]')

test('An inventory pauses the world, keeps its selection and never consumes the journal', async (t) => {
  const page = await openSite(t, 1024, 618, 1, true)
  await seed(page)
  await visit(page)
  await step(page)
  await page.keyboard.press('d')
  await step(page)
  await page.keyboard.press('i')
  const panel = page.getByRole('dialog', { name: 'Inventory' })
  assert.equal(await panel.isVisible(), true)
  assert.equal(await panel.getByRole('button').count(), 5)
  const at = await page.locator('#avatar').boundingBox()
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('#tool-name').textContent(), 'Handheld')
  await step(page)
  assert.deepEqual(await page.locator('#avatar').boundingBox(), at)
  await page.keyboard.press('Enter')
  assert.equal(await hand(page).getAttribute('aria-label'), 'Handheld')
  assert.equal(await panel.isVisible(), false)
  await page.keyboard.press('i')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Escape')
  assert.equal(await hand(page).getAttribute('aria-label'), 'Handheld')
  // Chromium can still deliver the next key to the old slot before it moves focus.
  await page.locator('#pockets button:enabled').first().dispatchEvent('keydown', { code: 'KeyM' })
  assert.ok(await page.locator('#journal').isVisible())
  await page.keyboard.press('Escape')
  await page.keyboard.press('m')
  await page.keyboard.press('i')
  assert.ok(await page.locator('#journal').isVisible())
  await page.keyboard.press('Escape')
  await page.keyboard.down('f')
  for (let i = 0; i < 13; i++) await step(page)
  await page.keyboard.up('f')
  await step(page)
  await revisit(page)
  await step(page)
  assert.equal(await hand(page).getAttribute('aria-label'), 'Handheld')
})

test('Two thumbs can still reach the tool, Use and Jump with the bag closed', async (t) => {
  const page = await openSite(t, 390, 844, 1, true, true)
  await seed(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page)
  await step(page)
  await page.locator('[data-key="right"]').tap()
  await step(page)
  for (const [width, height] of [[390,844], [320,600], [667,375], [844,390], [768,1024]]) {
    await page.setViewportSize({ width,height })
    await step(page)
    await page.locator('#bag').tap()
    const card = await page.locator('#inventory').boundingBox()
    assert.ok(card.x >= 0 && card.y >= 0 && card.width <= width && card.height <= height)
    await page.getByRole('button', {name:'Tuning fork'}).tap()
    assert.equal(await hand(page).getAttribute('aria-label'), 'Tuning fork')
    const boxes = await page.locator('.pad button:visible').evaluateAll((buttons) =>
      buttons.map((button) => {
        const { x,y,width,height } = button.getBoundingClientRect()
        return {key:button.dataset.key, x,y,width,height}
      }))
    for (const a of boxes) {
      assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.width <= width && a.y + a.height <= height, a.key)
      for (const b of boxes) if (a.key !== b.key) {
        const apart = a.x >= b.x + b.width || b.x >= a.x + a.width || a.y >= b.y + b.height || b.y >= a.y + a.height
        assert.ok(apart, width + ' ' + a.key + ' and ' + b.key)
      }
    }
    await hand(page).tap()
    await step(page)
  }
})
