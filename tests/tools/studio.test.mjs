// The workshop page behind shoot.mjs, album.mjs and flashes.mjs, in a real browser.
import assert from 'node:assert/strict'
import test, { after, before } from 'node:test'
import bench from '../lands/benches/explore.js'
import { studio } from '../../tools/lands/shoot.mjs'

/** @type {Awaited<ReturnType<typeof studio>>} */
let desk
before(async () => {
  desk = await studio({ bench: 'explore', viewport: { width: 640, height: 360 } })
})
after(() => desk?.close())

const [left, top] = bench.at
const camp = { land: 'explore', x: left + 7 * 16, y: top + 14 * 16 }
/** Where the camera looks instead of at her, and how far the gate has gone up. */
const seen = () =>
  desk.page.evaluate(() => {
    const w = window.studio.world()
    const gate = w.lands.get('explore').things.find((it) => it.when === 'gate')
    return { gaze: !!w.gaze, open: gate.open }
  })

test('A signal was on before she came: its gate stands open and nobody looks there', async () => {
  await desk.open(camp)
  await desk.run([], 60)
  assert.deepEqual(await seen(), { gaze: false, open: 0 })
  await desk.open({ ...camp, on: ['gate'] })
  await desk.run([], 60)
  const { gaze, open } = await seen()
  assert.ok(!gaze && open > 0)
})

test('The camera of flashes.mjs stays with her when something opens elsewhere', async () => {
  const opens = async () => {
    await desk.page.evaluate(() => {
      const w = window.studio.world()
      w.set(w.lands.get('explore'), 'gate', true)
    })
    await desk.run([], 30)
    return seen()
  }
  await desk.open(camp)
  assert.equal((await opens()).gaze, true)
  await desk.open(camp)
  await desk.steady()
  assert.equal((await opens()).gaze, false)
})

test('A single step is painted as well', async () => {
  await desk.open(camp)
  await desk.page.evaluate(() => {
    const { drawImage } = CanvasRenderingContext2D.prototype
    window.drawn = 0
    CanvasRenderingContext2D.prototype.drawImage = function (...all) {
      window.drawn++
      return drawImage.apply(this, all)
    }
  })
  for (const ticks of [1, 3]) {
    const before = await desk.page.evaluate(() => window.drawn)
    await desk.run([], ticks)
    assert.ok((await desk.page.evaluate(() => window.drawn)) > before)
  }
})

test('She runs to a column, taps a lever, waits for its signal, and hears of what never comes', async () => {
  // Beyond the lift, which is in her way.
  await desk.open({ ...camp, x: left + 16 * 16 })
  const shots = []
  await desk.press('right:@20 use :@gate', 60, async () => void shots.push(1))
  assert.equal(Math.floor(((await desk.where()).x - left) / 16), 20)
  assert.ok(shots.length > 1)
  await assert.rejects(desk.press(':@never'), /the signal never never came/)
})

test('She begins upon a thing or turned over, and a signal that is called found is named', async () => {
  await desk.open({ land: 'explore', upon: 'bank' })
  assert.ok(Math.abs((await desk.where()).x - left - 50 * 16) < 24)
  await desk.open({ ...camp, over: true })
  await desk.run([], 60)
  assert.ok((await desk.where()).y < camp.y - 48)
  assert.deepEqual(desk.problems, [])
  await desk.open({ ...camp, found: ['explore/gate'], visits: 2 })
  assert.match(desk.problems.splice(0).join(), /No thing is called explore\/gate.*--on gate/)
  assert.equal(await desk.page.evaluate(() => window.studio.world().visits('explore')), 2)
})
