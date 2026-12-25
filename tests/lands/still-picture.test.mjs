import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { brush } from '../../src/art/brush.js'
import def from '../../src/lands/still/index.js'
import { furniture } from '../../src/lands/still/furniture.js'
import { advance } from '../../src/lands/still/parts/fall.js'
import { rain, wet } from '../../src/lands/still/look/rain.js'

// Nobody looks here: a sheet that writes down what is put on it, in the order in which it comes.
function sheet() {
  const marks = []
  const ctx = {
    marks,
    canvas: { width: 640, height: 360 },
    fillStyle: '',
    globalAlpha: 1,
    fillRect: (...box) => marks.push([ctx.fillStyle, ...box].join()),
    drawImage: (image, ...box) => marks.push(['image', ...box].join()),
    // Tunnels on rides from neighbouring lands are painted one pixel at a time.
    createImageData: (width, height) => ({
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4),
    }),
    putImageData: ({ width, height }, x, y) => marks.push(['pixels', x, y, width, height].join()),
    getTransform: () => ({ a: 1, d: 1, e: -ctx.left, f: -ctx.top }),
    left: 0,
    top: 0,
  }
  for (const name of [
    'save',
    'restore',
    'translate',
    'scale',
    'clearRect',
    'setTransform',
    'beginPath',
    'closePath',
    'rect',
    'clip',
    'fill',
    'moveTo',
    'lineTo',
  ])
    ctx[name] = () => {}
  return ctx
}
globalThis.OffscreenCanvas ??= /** @type {any} */ (
  class {
    constructor(width, height) {
      Object.assign(this, { width, height })
    }
    getContext() {
      return (this.ctx ??= sheet())
    }
  }
)

const [left, top] = def.at
const at = (col, row, t) => ({ x: left + 16 * col + 8, y: top + 16 * row, kept: { t } })
const setTo = ({ land, w }, t) => assert.ok(advance(land, w, t))
const actor = ({ land }, name) => land.state.behind.far.find((it) => it.act.name === name)

/** What of the rain is in the picture around a place, as `[x, y]` in squares of the land. */
function drops(world, col, row) {
  const ctx = sheet()
  const [ox, oy] = [left + 16 * col - 320, top + 16 * row - 180]
  rain(/** @type {any} */ (ctx), { land: world.land, w: world.w, ox, oy, W: 640, H: 360 })
  return ctx.marks.map((one) => {
    const [, x, y] = one.split(',').map(Number)
    return [(x - left) / 16, (y - top) / 16]
  })
}

test('What stands in the rooms looks the same whenever T is the same, and changes while T goes', () => {
  const world = open('still', at(100, 66, 2))
  const { land, w } = world
  // The things of this file and the storeys, by the squares in which they were set down.
  const squares = new Set(furniture.flat(Infinity).map((one) => one.square?.join()))
  const all = land.things.filter(
    (it) => it.driven || squares.has(it.square?.join()) || /^at\//.test(it.name),
  )
  assert.ok(all.length > 40)
  const picture = () => {
    const ctx = sheet()
    const marks = []
    for (const it of all) {
      // Of a storey only what stands in it: its walls are painted once.
      const paint = it.shape ? it.draw : it.kind.paint
      if (!paint || it.away || it.kind.touch) continue
      Object.assign(ctx, { left: it.x - 320, top: it.y - 180 })
      paint.call(it.kind, it, brush(ctx), w, 0)
      marks.push(it.name + ' ' + ctx.marks.splice(0).join(';'))
    }
    return marks
  }
  const seen = new Map()
  for (const t of [1.3, 7.6, 12.4, 19.2, 27.5, 39]) {
    setTo(world, t)
    seen.set(t, picture())
  }
  for (const [t, before] of [...seen].reverse()) {
    setTo(world, t)
    assert.deepEqual(picture(), before, 'at ' + t)
  }
  assert.notDeepEqual(seen.get(1.3), seen.get(12.4))
})

test('Before the beginning everything can be painted: the guests, the steward, the mice and the open door', () => {
  // In the supper, in the hall over the cellar, and in the wine room.
  for (const [col, row] of [
    [33, 35],
    [43, 66],
    [16, 74],
  ]) {
    const { land, w, run } = open('still', at(col, row, 0))
    for (const t of [-0.1, -3, -8]) {
      land.kept.t = t
      run('', 2)
      const things = w.awake.filter((it) => it.kind.paint && !it.away && !it.shape)
      assert.ok(things.length > 20)
      for (const it of things) {
        const ctx = Object.assign(sheet(), { left: it.x - 320, top: it.y - 180 })
        it.kind.paint(it, brush(ctx), w, 0)
        for (const mark of ctx.marks) assert.ok(!mark.includes('NaN'), `${it.name} at ${t}: ${mark}`)
      }
    }
  }
})

test('Whoever strokes the cat sees the tag on her collar', () => {
  const world = open('still', at(124, 66, 39))
  const cat = world.thing('cat')
  const tags = () => {
    const ctx = Object.assign(sheet(), { left: cat.x - 320, top: cat.y - 180 })
    cat.kind.paint(cat, brush(ctx), world.w, 0)
    return ctx.marks.filter((one) => one.startsWith('#ffcc87') && one.endsWith('12,9')).length
  }
  world.run('', 10)
  assert.equal(tags(), 0)
  world.run('use', 2)
  assert.equal(tags(), 1)
})

test('It rains from T 26 on, not in the tunnel somebody walks in, and it hangs while she stands', () => {
  const world = open('still', at(100, 66, 25))
  assert.equal(drops(world, 70, 60).length, 0)
  setTo(world, 38)
  const wide = drops(world, 70, 60)
  assert.ok(wide.length > 200)
  assert.equal(wide.filter(([x, y]) => x > 54.2 && x < 87.8 && y > 62.1 && y < 66).length, 0)
  // West of the breach it comes down to the floor, and over the end of the tunnel lies a hat.
  assert.ok(drops(world, 52.6, 60).some(([x, y]) => x > 52 && x < 54 && y > 63))
  assert.ok(wide.filter(([x, y]) => Math.abs(x - 86.6) < 0.8 && y > 60.3 && y < 60.9).length > 6)
  world.run('', 60)
  assert.deepEqual(drops(world, 70, 60), drops(world, 70, 60))
  assert.equal(world.land.kept.t, 38)
})

test('She is wet under the open roof, and dry in the tunnel, in the cellar and before the storm', () => {
  const rains = (col, row, t) => {
    const world = open('still', at(col, row, t))
    world.run('', 30)
    return wet(world.land, world.w)
  }
  assert.equal(rains(91, 53, 34), true)
  assert.equal(rains(70, 66, 38), false)
  assert.equal(rains(50, 75, 38), false)
  assert.equal(rains(91, 53, 12), false)
})

test('One drop falls, once in a game, for whoever stands in the hanging rain long enough', () => {
  const world = open('still', at(91, 53, 34))
  const { w, run } = world
  const drop = world.thing('one-drop')
  const heard = []
  const { noise } = w
  w.noise = (name, ...more) => (heard.push(name), noise(name, ...more))
  run('', 120 * 11)
  assert.equal(drop.since, null)
  run('', 120 * 3)
  assert.ok(drop.since)
  assert.equal(heard.filter((name) => name === 'plip').length, 1)
  assert.ok(w.found.has(drop.id))
  const later = open('still', { ...at(91, 53, 34), found: [drop.id] })
  later.run('', 120 * 14)
  assert.equal(later.thing('one-drop').since, null)
})

test('The man on the ridge goes on only while she sits, and stays where the hollow is', () => {
  const world = open('still', at(80, 66, 30))
  const man = actor(world, 'topHat')
  world.run('right', 120)
  assert.equal(man.gone, 0)
  world.run('down', 400)
  assert.ok(man.gone > 5)
  const { gone } = man
  world.run('', 200)
  assert.ok(man.gone - gone < 0.5)
  world.run('down', 6000, () => man.gone === man.far)
  assert.equal(man.gone, man.far)
  const later = open('still', { ...at(80, 66, 30), found: [man.id] })
  assert.equal(actor(later, 'topHat').gone, man.far)
})

test('The swimmer is there only while time runs back', () => {
  const world = open('still', at(100, 66, 30))
  const it = actor(world, 'swimmer')
  world.run('left', 120)
  assert.equal(it.much, 0)
  world.run('down', 300)
  assert.equal(it.much, 1)
  world.run('', 120)
  assert.equal(it.much, 0)
})

test('What breaks knocks in both directions, and nothing sounds while she stands', () => {
  const world = open('still', at(84, 66, 16.8))
  const { w, run } = world
  const heard = []
  w.noise = (name) => void heard.push(name)
  run('', 200)
  assert.equal(heard.includes('knock'), false)
  run('right', 90)
  assert.ok(world.land.kept.t > 17.2)
  assert.ok(heard.includes('knock'))
  heard.length = 0
  run('down', 400, () => world.land.kept.t < 16.6)
  assert.ok(heard.includes('knock'))
})
