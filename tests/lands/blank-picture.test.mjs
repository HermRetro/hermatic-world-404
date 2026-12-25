import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { keep } from '../../src/lands/index.js'
import { music } from '../../src/lands/blank/music.js'
import { small } from '../../src/lands/blank/look/one-line.js'
import { leafAt } from '../../src/lands/blank/parts/behind/leaf.js'
import { strokes } from '../../src/lands/blank/parts/line/strokes.js'
import { squareOfEvening } from '../../src/lands/blank/parts/behind/evening-square.js'

// What the sheet does by itself, behind and before it, and most of it only while she keeps still.
const [left, top] = [-1360, -1916]
const place = (col, row) => ({ x: left + col * 16, y: top + row * 16 })
const fold = left + 1600
/** Steps in a second. */
const rate = 120

function stand(col, row, { calm = false, ...more } = {}) {
  const world = open('blank', { ...place(col, row), ...more })
  world.w.reduced = calm
  world.run('', 30)
  const heard = []
  const noise = world.w.noise
  world.w.noise = (name, x, y, options) => {
    heard.push({ name, ...options })
    return noise.call(world.w, name, x, y, options)
  }
  return { ...world, state: world.land.state, heard, seconds: (n) => world.run('', n * rate) }
}
const saved = (world) => JSON.parse(JSON.stringify(keep(world.w))).kept.blank

test('The Moth leaves its place, goes round behind the high windows and comes home', () => {
  const { state, run, seconds } = stand(70, 56)
  const { moth } = state
  const home = [moth.px, moth.py]
  moth.waits = 0.5
  seconds(3)
  assert.ok(moth.way)
  assert.ok(
    run('', 60 * rate, () => moth.py < top + 14 * 16),
    'as far up as the high windows',
  )
  assert.ok(run('', 60 * rate, () => !moth.way))
  assert.deepEqual([Math.round(moth.px), Math.round(moth.py)], home)
})

test('With reduced motion the loose squares and the hand still do what they do', () => {
  const at = stand(172, 40, { calm: true })
  at.seconds(16)
  assert.equal(at.state.scraps.whole, 1)
  const white = stand(108, 55, { calm: true })
  white.seconds(30)
  assert.ok(white.land.kept.drawn > 0)
})

test('The sky comes together while she keeps still on the planks, and falls apart at her first step', () => {
  const { state, run, seconds } = stand(172, 40)
  seconds(7)
  assert.equal(state.scraps.whole, 0)
  seconds(7)
  assert.equal(state.scraps.whole, 1)
  run('right', 400)
  assert.equal(state.scraps.whole, 0)
  // The same behind.
  const back = stand(27, 40)
  back.seconds(14)
  assert.equal(back.state.scraps.whole, 1)
})

test('A hand draws one small thing beside her, waits when she goes on, and what is finished stays', () => {
  const world = stand(108, 55)
  const { land, state, run, seconds, heard } = world
  seconds(11)
  const at = state.hand.at
  assert.ok(at !== null && state.hand.far[at] > 0 && land.kept.drawn === 0)
  assert.ok(
    heard.some(({ name }) => name === 'pencil-paper'),
    'one hears the pen',
  )
  run('left', 40)
  const far = state.hand.far[at]
  seconds(5)
  assert.equal(state.hand.far[at], far)
  world.h.x = place(108, 55).x
  seconds(30)
  assert.equal(land.kept.drawn, 1 << at)
  const again = open('blank', { ...place(108, 55), kept: saved(world) })
  assert.equal(again.land.kept.drawn, 1 << at)
  assert.equal(small.length, 7)
})

test('Behind the sheet no hand draws', () => {
  const { land, state, seconds } = stand(60, 56)
  seconds(25)
  assert.equal(state.hand.at, null)
  assert.equal(land.kept.drawn, 0)
})

test('Somebody wades through the ink to her, stops before her and goes back', () => {
  for (const col of [133, 66]) {
    const { state, run, seconds, heard, h } = stand(col, 55)
    const { waders } = state
    seconds(8)
    assert.ok(waders.walk, 'after a while at column ' + col)
    assert.ok(run('', 30 * rate, () => waders.prints.length > 3))
    assert.ok(waders.prints.every(({ front, back }) => front !== null && back !== null))
    assert.ok(run('', 30 * rate, () => waders.walk?.back))
    const x = h.x < fold ? 2 * fold - h.x : h.x
    assert.ok(Math.abs(waders.walk.x - x) > 20, 'never into her')
    assert.ok(run('', 30 * rate, () => !waders.walk))
    assert.ok(heard.some(({ name }) => name === 'plip') && heard.some(({ name }) => name === 'footfall'))
  }
})

test('Where a line drips in the Snow of Ink something comes up, and is older after the next snow', () => {
  const world = stand(156, 40)
  const { land, state, thing, run } = world
  // A slope high over the floor, down to the left.
  for (let n = 0; n < 12; n++) {
    state.line.draw(163 - n, 36 + n, 2)
    state.threads.add(163 - n, 36 + n, 2)
  }
  const snow = thing('ink-snow')
  snow.waits = 0
  run('', 40 * rate)
  assert.match(land.kept.grown, /^\d\d1/)
  snow.waits = 0
  run('', 40 * rate)
  assert.match(land.kept.grown, /^\d\d2/)
  const again = open('blank', { ...place(156, 40), kept: saved(world) })
  assert.equal(again.land.kept.grown, land.kept.grown)
})

test('The square of evening stands in the missing tooth when the sun goes down, and not in the rain', () => {
  const at = (hour, weather = 'clear') => squareOfEvening({ hour: () => hour, weather: () => weather })
  const tooth = { x: left + 140 * 16, y: top + 37 * 16 }
  for (const hour of [19.6, 19.9, 20.2]) {
    const { x, y, power } = at(hour)
    assert.deepEqual({ x, y }, tooth)
    assert.equal(power, 1)
  }
  assert.equal(at(12), null)
  assert.equal(at(20, 'rain'), null)
  assert.equal(at(1).tone[0], '#b9cbe8')
})

test('The seat before the unfinished sky covers one square after the other while she keeps still up there', () => {
  const { state, run, h } = stand(172, 40)
  for (let col = 162; col < 170; col++) state.threads.add(col, 18, 1)
  Object.assign(h, { ...place(166, 18), vx: 0, vy: 0 })
  run('', 10)
  const { painter } = state
  assert.ok(h.y < top + 26 * 16, 'she stands on the Wire')
  run('', 14 * rate)
  assert.ok(painter.done >= 1)
  const low = stand(172, 40)
  low.seconds(14)
  assert.equal(low.state.painter.done, 0)
})

test('Every stroke is a note, as high as its place, and behind the sheet a lower one', () => {
  const walk = (col, row, keys, name) => {
    const world = stand(col, row)
    if (row < 50)
      for (let c = col - 12; c <= col + 12; c++) {
        world.state.line.draw(c < 100 ? 199 - c : c, row, 1)
        world.state.threads.add(c < 100 ? 199 - c : c, row, 1)
      }
    Object.assign(world.h, { ...place(col, row), vx: 0, vy: 0 })
    world.run('', 20)
    world.run(keys, 90)
    return world.heard.filter((one) => one.name === name).map(({ note }) => note)
  }
  const low = walk(112, 48, 'right', 'pluck')
  const high = walk(150, 30, 'right', 'pluck')
  const behind = walk(60, 48, 'left', 'behind:glass-note')
  assert.ok(low.length > 1 && high.length > 1 && behind.length > 1)
  assert.ok(high[0] > low[0] && low[0] > behind[0], [high[0], low[0], behind[0]].join())
})

test('The song of the harbour goes away along the planks, and on the white there is none', () => {
  const { w, land, h } = stand(198, 40)
  const at = (col, row = 40) => {
    Object.assign(h, place(col, row))
    return music(w, land)
  }
  const loud = ({ mix }) => (typeof mix === 'number' ? mix : mix.lead + mix.second)
  const way = [199, 190, 182, 171].map((col) => loud(at(col)))
  for (let n = 1; n < way.length; n++) assert.ok(way[n] < way[n - 1], way.join())
  assert.equal(loud(at(169)), 0)
  assert.equal(loud(at(110, 56)), 0)
  assert.ok(loud(at(60, 56)) > 0 && loud(at(74, 37)) === 0, 'quiet at the bench')
  land.state.idle = 6
  assert.equal(at(177.5, 36).tune, 'evergreen')
})

test('A loose leaf falls past at the side, never where she stands', () => {
  let seen = 0
  for (let t = 0; t < 900; t += 0.25) {
    const leaf = leafAt(t, 569, 320)
    if (!leaf) continue
    seen++
    assert.ok(Math.abs(leaf.x - 569 / 2) > 90)
  }
  assert.ok(seen > 100 && seen < 400)
})

test('A sheet full of lines, plants and drawings still fits into the save', () => {
  const all = strokes()
  // Down to the floor, below which there is nothing but ground.
  for (let col = 100; col < 170; col++)
    for (let row = 0; row < 57; row++) for (const kind of [1, 2, 4]) all.draw(col, row, kind)
  const text = all.text()
  assert.ok(text.length < 2010, String(text.length))
  assert.ok([...strokes(text).all()].length === [...all.all()].length)
  assert.equal(strokes('').text().length, 2)
  assert.equal([...strokes(strokes('').text()).all()].length, 0)
})
