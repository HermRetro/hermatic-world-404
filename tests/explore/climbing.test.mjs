import { test } from 'node:test'
import assert from 'node:assert/strict'
import { launch } from '../../tools/browser.mjs'
import { serve, holdClock, visit, revisit } from '../helpers/site.mjs'
import { ascents } from '../../src/explore/routes.js'
import { wander } from '../../src/explore/walk.js'
import { climbInputs } from '../../tools/walk-world.mjs'

const key = 'hermretro.world404.walk.v1'
const name = (page) => page.locator('#crossing span').textContent()
const area = (page) => page.locator('#scene').evaluate((e) => [e.dataset.region, e.dataset.trail])

const stage = (save) => wander({ getItem: () => JSON.stringify(save) })

// Play actual keys, including releases between jumps. Inspect consecutive
// pictures at 30 Hz throughout the flight, descent and the two mouths.
async function traverse(page, actions) {
  let held = 0
  for (const { keys, frames } of actions) {
    for (const [flag, button] of [
      [1, 'a'],
      [2, 'd'],
      [4, 'Space'],
      [16, 's'],
    ]) {
      if ((held & flag) === (keys & flag)) continue
      if (keys & flag) await page.keyboard.down(button)
      else await page.keyboard.up(button)
    }
    held = keys
    await page.evaluate(async (frames) => {
      const c = document.querySelector('#game')
      const ctx = c.getContext('2d')
      const read = () => ctx.getImageData(0, 0, c.width, c.height).data
      const check = (window.scan ??= { pixels: read(), worst: 0, frame: 0 })
      for (let i = 0; i < frames; i += 2) {
        await window.advance((Math.min(frames - i, 2) * 1000) / 60)
        const z = read()
        let total = 0,
          samples = 0
        for (let y = 1; y < c.height; y += 5)
          for (let x = 1; x < c.width; x += 5) {
            const j = (y * c.width + x) * 4
            if (z[j + 3] !== 255) throw Error('Missing scenery at ' + x + ',' + y)
            for (let k = j; k < j + 3; k++) total += Math.abs(z[k] - check.pixels[k])
            samples++
          }
        const change = total / (samples * 3)
        check.frame++
        if (change > check.worst) {
          check.worst = change
          check.at = check.frame
        }
        check.pixels = z
      }
    }, frames)
  }
  assert.equal(held, 0)
  return page.evaluate(() => {
    const { worst, at } = window.scan
    delete window.scan
    return { change: worst, frame: at }
  })
}

test('The desktop camera crosses the sky and cavern mouths both ways and resumes halfway up the wall', async (t) => {
  const browser = await launch()
  t.after(() => browser.close())
  for (const r of ascents) {
    const { bottom, top } = r
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } })
    const errors = await serve(page)
    await holdClock(page)
    await page.addInitScript(
      ([key, seed]) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(seed))
        delete window.AudioContext
        delete window.webkitAudioContext
      },
      [key, { id: bottom.site.id, x: bottom.x - bottom.site.left, trail: bottom.ground.trail }],
    )
    await visit(page)
    await page.evaluate(() => window.advance(1))
    assert.equal(await name(page), top.site.name)
    assert.equal(await page.locator('#crossing kbd').textContent(), 'Space')
    await page.keyboard.down('w')
    await page.evaluate(() => window.advance(175))
    await page.keyboard.up('w')
    assert.deepEqual(await area(page), [bottom.site.name, bottom.ground.trail ?? ''])
    const g = stage({ id: bottom.site.id, x: bottom.x - bottom.site.left, trail: bottom.ground.trail })
    const up = climbInputs(g, r, true)
    const split = up.landings.find((p) => p.ground === r.lookout.resting).index + 1
    const a = await traverse(page, up.actions.slice(0, split))
    assert.equal(await name(page), r.name)
    assert.equal(await page.locator('#crossing kbd').textContent(), 'S')
    assert.equal(await page.locator('#area').textContent(), '')
    await page.keyboard.press('m')
    assert.equal(await page.locator('#location').textContent(), r.name)
    await page.keyboard.press('m')
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    const save = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
    assert.equal(save.foot, 'perch')
    assert.equal(save.rest, r.lookout.resting.rest)
    await revisit(page)
    await page.evaluate(() => window.advance(1))
    assert.equal(await name(page), r.name)
    const b = await traverse(page, up.actions.slice(split))
    assert.deepEqual(await area(page), [top.site.name, top.ground.trail ?? ''])
    assert.equal(await name(page), bottom.site.name)
    assert.equal(await page.locator('#crossing kbd').textContent(), 'S')
    // Wait for the camera to settle at the lip. The drop prompt should
    // leave the first landing and its lit edge in view.
    const visibleBelow = await page.evaluate(async () => {
      for (let i = 0; i < 12; i++) await window.advance(60)
      const screen = document.querySelector('#game')
      const box = screen.getBoundingClientRect()
      const feet = parseFloat(document.querySelector('#avatar').style.top) / 100
      const label = document.querySelector('#crossing').getBoundingClientRect()
      return ((label.top - box.top) / box.height - feet) * screen.height
    })
    assert.ok(visibleBelow > r.ledges.at(-1).top - r.cap.top + 3, r.name)
    await page.keyboard.press('n')
    const c = await traverse(page, climbInputs(g, r, false).actions)
    assert.deepEqual(await area(page), [bottom.site.name, bottom.ground.trail ?? ''])
    for (const spike of [a, b, c]) assert.ok(spike.change < 22, r.name + ' ' + JSON.stringify(spike))
    await page.close()
    assert.deepEqual(errors, [])
  }
})

test('Reduced motion keeps the sky still at rest and crosses the last ice steps without a camera cut', async (t) => {
  const browser = await launch()
  t.after(() => browser.close())
  const page = await browser.newPage({
    viewport: { width: 1280, height: 640 },
    reducedMotion: 'reduce',
  })
  const errors = await serve(page)
  await holdClock(page)
  const r = ascents.find((r) => r.kind === 'draft')
  const site = r.bottom.site
  const plan = climbInputs(
    stage({ id: site.id, x: r.bottom.x - site.left, trail: r.bottom.ground.trail }),
    r,
    true,
  )
  const start = plan.landings.at(-7)
  await page.addInitScript(
    ([k, save]) => {
      localStorage.setItem(k, JSON.stringify(save))
      delete window.AudioContext
    },
    [
      key,
      { id: site.id, x: start.x - site.left, trail: r.name, foot: 'perch', rest: start.ground.rest },
    ],
  )
  await visit(page)
  await page.evaluate(() => window.advance(1))
  assert.deepEqual(await area(page), [site.name, r.name])
  const picture = () => page.locator('#game').evaluate((c) => c.toDataURL())
  const atRest = await picture()
  await page.evaluate(() => window.advance(1000))
  assert.ok(atRest === (await picture()))
  const peak = await traverse(page, plan.actions.slice(start.index + 1))
  assert.ok(peak.change < 22, JSON.stringify(peak))
  assert.deepEqual(await area(page), [r.top.site.name, ''])
  assert.deepEqual(errors, [])
})

test('Steering out onto each lookout reveals a living view and the return to the shelf survives a reload', async (t) => {
  const browser = await launch()
  t.after(() => browser.close())
  for (const r of ascents) {
    const { bottom, lookout } = r
    const page = await browser.newPage({ viewport: { width: 1376, height: 672 } })
    const errors = await serve(page)
    await holdClock(page)
    await page.addInitScript(
      ([k, seed]) => {
        if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(seed))
        delete window.AudioContext
      },
      [
        key,
        {
          id: bottom.site.id,
          x: bottom.x - bottom.site.left,
          trail: r.name,
          foot: 'perch',
          rest: lookout.resting.rest,
        },
      ],
    )
    await visit(page)
    const walk = (ms) =>
      page.evaluate(async (ms) => {
        for (let i = 0; i < ms; i += 80) await window.advance(Math.min(80, ms - i))
      }, ms)
    const outward = lookout.side > 0 ? 'd' : 'a',
      back = outward === 'd' ? 'a' : 'd'
    await page.keyboard.down(outward)
    await walk(3200)
    await page.keyboard.up(outward)
    await walk(300)
    assert.equal(await page.locator('#crossing').isVisible(), false)
    const changed = await page.evaluate(async (side) => {
      const c = document.querySelector('#game')
      const ctx = c.getContext('2d')
      const read = () =>
        ctx.getImageData(
          side > 0 ? Math.round(c.width * 0.61) : 0,
          0,
          Math.floor(c.width * 0.39),
          c.height * 0.6,
        ).data
      const a = read()
      for (let i = 0; i < 12; i++) await window.advance(120)
      const z = read()
      let moved = 0
      for (let i = 0; i < z.length; i += 4)
        if (Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]) > 24)
          moved++
      return moved
    }, lookout.side)
    assert.ok(changed > 30, r.name + ' appeared still')
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    const save = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
    assert.equal(save.foot, 'lookout', r.name)
    assert.ok(Math.abs(save.x + bottom.site.left - lookout.end) < 12, r.name)
    await revisit(page)
    await walk(50)
    assert.deepEqual(await area(page), [bottom.site.name, r.name])
    await page.keyboard.down(back)
    await walk(((Math.abs(lookout.end - bottom.x) - 9) * 1000) / 196)
    await page.keyboard.up(back)
    await walk(100)
    assert.equal(await page.locator('#crossing').isVisible(), true, r.name)
    // Leaving the overlook saved the join at the edge of the shelf.
    // Save the actual stopping point after the walk across it as well.
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    const from = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
    const g = stage(from)
    assert.equal(g.hero.ground, lookout.resting)
    assert.ok(Math.abs(g.hero.x - bottom.x) < 8, r.name)
    await revisit(page)
    await page.evaluate(() => window.advance(1))
    const down = await traverse(page, climbInputs(g, r, false).actions)
    assert.ok(down.change < 22, r.name + ' ' + JSON.stringify(down))
    assert.deepEqual(await area(page), [bottom.site.name, bottom.ground.trail ?? ''])
    await page.close()
    assert.deepEqual(errors, [])
  }
})
