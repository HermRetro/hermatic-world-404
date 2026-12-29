import { test } from 'node:test'
import assert from 'node:assert/strict'
import { launch } from '../../tools/browser.mjs'
import { holdClock, serve, visit } from '../helpers/site.mjs'
import { crossings } from '../../src/explore/routes.js'
import { cruise, rate, rideSeconds, upward } from '../../src/explore/walk.js'
import { course, elevation, shaftDepth, siding, span } from '../../src/explore/course.js'

const key = 'hermretro.world404.walk.v1'
const routes = crossings.filter(([a, b]) => a.site !== b.site)

test('Each crossing has its own view, shared by both ends of the route', () => {
  const views = new Set()
  for (const [origin, destination] of routes) {
    assert.ok(origin.vista, origin.site.name)
    assert.equal(origin.vista, destination.vista)
    assert.ok(!views.has(origin.vista), origin.vista)
    views.add(origin.vista)
  }
})

test('Every vehicle has clearance at both berths, including the sail, roof and rigging', () => {
  const height = { balloon: 170, train: 63, cart: 42, ferry: 68, lift: 85 }
  for (const stop of routes.flat()) {
    const { site, ground, x, y, kind } = stop
    const nearby = site.path.geometry
    for (let u = x - 42; u <= x + 42; u++) {
      const label = site.name + ' ' + kind + ' at ' + (u - site.left)
      assert.ok(Math.abs(ground.surface(u) - y) < 0.01, label + ' is not level')
      for (const shape of nearby) {
        if (shape === ground || u < shape.left || u > shape.right) continue
        const gap = y - shape.surface(u)
        assert.ok(gap < 0 || gap >= height[kind], label + ' inside ' + shape.id)
      }
    }
  }
})

test('A boat has open water ahead and an uninterrupted stretch of pier behind', () => {
  for (const s of routes.flat().filter((s) => s.kind === 'ferry')) {
    const { site, x, y, exit, ground } = s
    const { left, right } = ground.bay
    const open = exit > 0 ? right - x : x - left
    assert.equal(exit > 0 ? ground.right - x : x - ground.left, 44, site.name)
    assert.ok(open >= 400, site.name + ' faces a wall')
    for (const other of site.stops) {
      if (other === s || Math.abs(other.y - y) > 190) continue
      assert.ok(Math.abs(other.x - x) > 300, site.name + ' crowded by ' + other.kind)
    }
    const shapes = site.path.geometry
    for (let i = -260; i < open - 36; i++) {
      const u = x + exit * i
      if (i < 0) assert.equal(ground.surface(u), y, site.name)
      for (const w of shapes) {
        if (w === ground || u < w.left || u > w.right) continue
        assert.ok(Math.abs(w.surface(u) - y) > 200, site.name + ' pier crossed by ' + w.id)
      }
    }
  }
})

test('The whole track to the portal clears the walks and steps even on a panoramic display', () => {
  for (const s of routes.flat().filter((s) => s.kind === 'cart' || s.kind === 'train')) {
    const { site, x, y, exit, ground } = s
    for (const w of site.path.geometry) {
      if (w === ground) continue
      for (let i = 44; i <= siding(1560); i++) {
        const u = x + exit * i
        if (u < w.left || u > w.right) continue
        const gap = w.surface(u) - (y - elevation(i))
        assert.ok(gap > 26 || gap < -90, site.name + ' rail through ' + w.id + ' at ' + i)
      }
    }
  }
})

test('The outward and return journeys follow one course with a slow start, cruise and stop', () => {
  for (const [a, b] of routes) {
    const duration = rideSeconds[a.kind]
    const length = a.kind === 'lift' ? shaftDepth : span
    const frames = duration * rate
    let last = 0
    let speed = 0
    for (let i = 0; i <= frames; i++) {
      const p = cruise(i / frames)
      const velocity = (p - last) * length * rate
      assert.ok(velocity >= -1e-8 && velocity < 155, a.vista + ' speed ' + velocity)
      assert.ok(Math.abs(velocity - speed) * rate < 100, a.vista + ' abrupt change of speed')
      last = p
      speed = velocity
      const out = course(a, p, 640, 320)
      const back = course(b, 1 - p, 640, 320)
      assert.equal(out.at, back.at, a.vista)
      if (i * 2 !== frames) {
        assert.ok(out.stop === back.stop, a.vista)
        assert.equal(out.dx, back.dx)
        assert.equal(out.dy, back.dy)
      }
    }
    assert.equal(last, 1)
    assert.ok(speed < 0.01, a.vista)
  }
})

// Compare two points during the open part of a crossing. Only sample the
// upper scenery to either side of the passenger. Movement of the avatar,
// the in-world vehicle and the interface cannot pass this check.
async function watch(page, ms) {
  return page.evaluate(async (ms) => {
    const ctx = document.querySelector('#game').getContext('2d')
    const { width, height } = ctx.canvas
    const phase = document.querySelector('#scene').dataset
    const read = () => ctx.getImageData(0, 0, width, height).data
    const advance = async (n) => {
      for (let i = 0; i < n; i += 120) await window.advance(Math.min(n - i, 120))
    }
    function change(a, b) {
      let total = 0,
        pixels = 0
      for (let y = 8; y < height * 0.59; y += 2)
        for (let x = 8; x < width - 8; x += 2) {
          if (Math.abs(x - width / 2) < 72) continue
          const j = (x + y * width) * 4
          for (let k = j; k < j + 3; k++) total += Math.abs(a[k] - b[k])
          pixels++
          if (!b[j + 3]) throw Error('Unpainted crossing at ' + x + ',' + y)
        }
      return total / (3 * pixels)
    }
    await advance(ms * 0.27)
    const start = read()
    const region = phase.region
    await advance(ms * 0.23 - 44)
    const a = read()
    await advance(18)
    const b = read()
    return { region, stillHere: phase.region === region, motion: change(start, a), middle: change(a, b) }
  }, ms)
}

test('All the scenic routes travel automatically, play their own scenery and stop only at the other end', async (t) => {
  const browser = await launch()
  t.after(() => browser.close())
  for (const [origin, destination] of routes) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } })
    const errors = await serve(page)
    await holdClock(page)
    // Start a few paces from the centre to exercise the walk aboard.
    const offset = upward(origin) ? -28 : 28
    const seed = {
      id: origin.site.id,
      x: origin.x - origin.site.left + offset,
      trail: origin.ground.trail,
    }
    await page.addInitScript(
      ([key, seed]) => {
        localStorage.setItem(key, JSON.stringify(seed))
        delete window.AudioContext
        delete window.webkitAudioContext
      },
      [key, seed],
    )
    await visit(page)
    assert.deepEqual(errors, [], origin.site.name + ' on reload')
    const advance = (ms) =>
      page.evaluate(async (ms) => {
        for (let i = 0; i < ms; i += 120) await window.advance(Math.min(ms - i, 120))
      }, ms)
    const target = () => page.locator('#crossing span').textContent()
    await advance(1)
    for (const from of [origin, destination]) {
      const desc = from.site.name + ' to ' + from.name
      const ms = rideSeconds[from.kind] * 1000
      assert.equal(await target(), from.name, desc)
      await page.keyboard.press(from !== origin && upward(from) ? 'w' : 'e')
      await advance(35)
      if (from === origin) await advance(165)
      assert.ok(await page.locator('#crossing').isHidden(), desc)
      await page.keyboard.down('d')
      await page.keyboard.press('Space')
      await page.keyboard.press('e')
      const during = await watch(page, ms)
      await page.keyboard.up('d')
      assert.equal(during.region, from.site.name, desc)
      assert.ok(during.stillHere, desc)
      assert.ok(during.motion > 1, desc + ' static background ' + during.motion)
      assert.ok(during.middle < 11, desc + ' cut at midpoint ' + during.middle)
      await advance(ms * 0.54)
      assert.equal(await target(), from.to.name, desc)
      const save = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
      assert.equal(save.id, from.to.site.id, desc)
      assert.equal(save.trail, from.to.ground.trail, desc)
      assert.equal(save.x, from.to.x - from.to.site.left, desc)
      assert.deepEqual(save.seen.toSorted(), [origin.site.id, destination.site.id].sort())
      await page.keyboard.press('n')
    }
    await page.close()
    assert.deepEqual(errors, [])
  }
})
