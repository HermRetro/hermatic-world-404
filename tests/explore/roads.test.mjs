// Real keyboard input on the packaged page. Staging one save at the west end
// of each road lets us check every horizontal approach in a single session.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { launch } from '../../tools/browser.mjs'
import { serve, holdClock, visit } from '../helpers/site.mjs'
import { roads } from '../../src/explore/routes.js'
import { rate, wander } from '../../src/explore/walk.js'
import { walkInputs } from '../../tools/walk-world.mjs'

async function follow(page, road, key) {
  const east = key === 'ArrowRight'
  const site = east ? road.sites[0] : road.sites.at(-1)
  const state = { id: site.id, x: east ? 40 : site.right - site.left - 40 }
  const g = wander({ getItem: () => JSON.stringify(state) })
  g.storage = null
  let previous = site,
    tick = 0
  const joins = []
  const actions = walkInputs(g, east ? road.right - 40 : road.left + 40, ({ site }) => {
    tick++
    if (previous !== site) joins.push(tick)
    previous = site
  })
  assert.equal(joins.length, road.sites.length - 1)
  // Use actual keyboard events through the packaged controls. Compare
  // the same five ticks at each seam, allowing for the jumps in between.
  let elapsed = 0,
    held = 0
  const trace = []
  for (const action of actions) {
    for (const [bit, code] of [
      [1, 'ArrowLeft'],
      [2, 'ArrowRight'],
      [4, 'Space'],
    ]) {
      if ((held & bit) === (action.keys & bit)) continue
      if (action.keys & bit) await page.keyboard.down(code)
      else await page.keyboard.up(code)
    }
    held = action.keys
    const count = action.frames * 2
    const arrivals = joins.filter((x) => x >= elapsed && x < elapsed + count).map((x) => x - elapsed)
    const frames = await page.evaluate(
      async ({ count, arrivals, rate }) => {
        const canvas = document.getElementById('game')
        const scene = document.getElementById('scene')
        const ctx = canvas.getContext('2d')
        const snapshot = () => ctx.getImageData(0, 0, canvas.width, canvas.height).data
        const trace = []
        let tick = 0
        const until = async (end) => {
          while (tick < end) {
            const n = Math.min(end - tick, rate / 5)
            await window.advance((1000 * n) / rate)
            tick += n
          }
        }
        for (const arrival of arrivals) {
          await until(arrival - 2)
          const before = snapshot()
          const from = scene.dataset.region
          await until(arrival + 3)
          const after = snapshot()
          let difference = 0,
            transparent = 0
          for (let i = 0; i < after.length; i += 4) {
            for (let k = 0; k < 3; k++) difference += Math.abs(before[i + k] - after[i + k])
            if (after[i + 3] < 255) transparent++
          }
          trace.push({
            from,
            to: scene.dataset.region,
            transparent,
            delta: difference / (3 * canvas.width * canvas.height),
            trail: scene.dataset.trail,
          })
        }
        await until(count)
        return trace
      },
      { count, arrivals, rate },
    )
    elapsed += count
    trace.push(...frames)
  }
  await page.keyboard.down(key)
  await page.evaluate(() => window.advance(125))
  await page.keyboard.up(key)
  await page.evaluate(() => window.advance(125))
  assert.equal(trace.length, joins.length)
  return trace
}

test('All district joins can be crossed both ways without a cut, blank frame or involuntary detour', async (t) => {
  const browser = await launch()
  t.after(() => browser.close())
  for (const road of roads) {
    const { sites } = road
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } })
    const errors = await serve(page)
    await holdClock(page)
    await page.addInitScript((id) => {
      window.localStorage.setItem('hermretro.world404.walk.v1', JSON.stringify({ id, x: 40 }))
      delete window.AudioContext
      delete window.webkitAudioContext
    }, sites[0].id)
    await visit(page)
    await page.evaluate(() => window.advance(1))
    for (const key of ['ArrowRight', 'ArrowLeft']) {
      const trace = await follow(page, road, key)
      const path = key === 'ArrowRight' ? sites : [...sites].reverse()
      for (const [i, frame] of trace.entries()) {
        const label = path[i].name + ' to ' + path[i + 1].name
        assert.equal(frame.from, path[i].name, label)
        assert.equal(frame.to, path[i + 1].name, label)
        assert.equal(frame.trail, '', label)
        assert.equal(frame.transparent, 0, label)
        // Moving eight logical pixels can change the fine details, but
        // never the whole picture or the entire lighting of the room.
        assert.ok(frame.delta < 19, label + ' mean channel change ' + frame.delta)
      }
      await page.keyboard.press('n')
    }
    await page.close()
    assert.deepEqual(errors, [])
  }
})
