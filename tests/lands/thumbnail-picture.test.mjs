import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import land from '../../src/lands/thumbnail/index.js'
import { across, block, corner } from '../../src/lands/thumbnail/lattice.js'
import { dotted } from '../../src/lands/thumbnail/look/figure.js'
import { there } from '../../src/lands/thumbnail/look/window.js'
import { coarse, fine } from '../../src/lands/thumbnail/rooms/index.js'

const at = (col, floor) => ({ x: corner[0] + col * 16 + 8, y: corner[1] + floor * 16 })
const stand = (col, floor, more = {}) => {
  const game = open(land, { ...at(col, floor), ...more })
  const { far, close } = game.land.state.behind
  const cast = [...far, ...close]
  return { ...game, cast, who: (name) => cast.find((it) => it.name === name || it.act.name === name) }
}

/** Lets only one of those behind her come, and that at once. */
function only(game, name) {
  for (const it of game.cast) {
    if (!it.comes) continue
    const own = it.name === name || it.act.name === name
    it.comes = own
      ? { rooms: it.comes.rooms, after: 0, chance: 1, rest: 999 }
      : { when: 'nobody ever sets this' }
  }
  return game.who(name)
}

/** The dots somebody behind her is painted with, as they lie on the lines of the land. */
function painted(it, w) {
  const { rate } = it.layer
  const [dx, dy] = [w.hero.x * (1 - rate), w.hero.y * (1 - rate)].map(Math.round)
  const [x, y] = [w.hero.x - dx, w.hero.y - 20 - dy]
  const all = []
  const d = (tone, u, v, wide) => all.push({ tone, x: u + dx, y: v + dy, wide })
  const box = { left: x - 330, right: x + 330, top: y - 190, bottom: y + 190 }
  const s = { ...box, w, dx, dy, foot: it.layer.y * rate, t: w.time, shine() {} }
  // As if no lamp were near: what is drawn in light needs a canvas.
  const { state } = it.land
  const { sharp } = state
  state.sharp = new Uint8Array(sharp.length)
  it.act.paint(it, { d, ctx: {} }, s)
  state.sharp = sharp
  return all
}

test('Taken down from the wall, both ends of the map fit on even the narrowest phone', () => {
  const { w, h, thing, run } = stand(178, 40, { found: ['on:thumbnail/stamps'] })
  run('', 40)
  run('use')
  const strip = thing('world-strip')
  for (const [width, height] of [
    [142, 370],
    [185, 370],
    [320, 320],
    [640, 320],
  ]) {
    const left = h.x - Math.floor(width / 2) + 16
    const top = h.y - Math.round(height * 0.64)
    const ctx = { canvas: { width, height }, getTransform: () => ({ e: -left, f: -top }) }
    const edges = []
    const d = (_, x, y, wide = 1, tall = 1) => {
      edges.push(x - left, x - left + wide)
      assert.ok(y - top > height * 0.2, 'below the place name')
      assert.ok(y + tall < h.y - 61, 'above the key')
    }
    strip.kind.near(strip, { ctx, d }, w)
    assert.ok(Math.min(...edges) > 0 && Math.max(...edges) < width)
    assert.ok(Math.max(...edges) - Math.min(...edges) > Math.min(width - 20, strip.w * 1.35))
  }
})

test('Wherever the sky is seen in light or in the dark, the distance is painted', () => {
  const game = stand(212, 52)
  for (const map of [fine, coarse])
    for (let row = 4; row < 72; row++)
      for (let col = 34; col < 212; col++)
        if (map[row][col] === ':') assert.ok(there(col >> 1, row >> 1, game.land), col + ',' + row)
  // Deep in the hill nobody ever sees it, and it costs nothing there.
  assert.ok(!there(70, 26, game.land) && !there(50, 32, game.land))
})

test('A figure in the distance is dots in the dark and leaves the blocks with light on them alone', () => {
  const game = stand(212, 52)
  const seen = []
  const b = { d: (tone, x, y) => seen.push([x, y]) }
  const s = { dx: 0, dy: 0 }
  const rows = ['KKKK', 'KKKK']
  const plan = { at: /** @type {[number, number]} */ ([212, 40]), size: 16, rows, inks: { K: 'red' } }
  dotted(b, s, game.land, plan)
  assert.equal(seen.length, 8)
  game.land.state.sharp[19 * across + 105] = 1
  seen.length = 0
  dotted(b, s, game.land, plan)
  assert.equal(seen.length, 4)
  dotted(b, s, game.land, { ...plan, ever: true })
  assert.equal(seen.length, 12)
})

test('Whoever stands on the far hill does what she does, half a second later', () => {
  const { run, who } = stand(222, 52)
  const it = who('far-hill')
  run('', 90)
  assert.equal(it.pose, 'stand')
  const poses = []
  run('left', 90, () => void poses.push(it.pose))
  assert.equal(poses[20], 'stand')
  assert.ok(
    poses.slice(66).some((pose) => pose !== 'stand'),
    poses.join(),
  )
  assert.equal(it.dir, -1)
})

test('Sitting down it sits where the nearest stamp is that nobody has compared', () => {
  const { run, who, w } = stand(218, 52)
  const it = who('far-hill')
  run('down', 200)
  assert.equal(it.pose, 'sit')
  assert.equal(it.place.letter, 'j')
  assert.ok(painted(it, w).length > 6)
  const later = stand(218, 52, { kept: { stamps: 'j' } })
  later.run('down', 200)
  assert.ok(later.who('far-hill').place.letter !== 'j')
  const done = stand(218, 52, { kept: { stamps: 'jlhcs' } })
  done.run('down', 200)
  assert.equal(done.who('far-hill').place, null)
})

test('For every lamp here there is one over there that burns while this one is out', () => {
  const { cast, run, thing, w } = stand(214, 52)
  const lights = cast.filter((it) => it.act.name === 'lights-over-there')
  assert.equal(lights.length, 8)
  for (const it of lights) assert.ok(thing(it.lamp), it.lamp)
  const other = lights.find((it) => it.lamp === 'board-lamp')
  const bright = () => painted(other, w).some(({ tone }) => tone === '#fff3bb')
  const lamp = thing('board-lamp')
  run('', 10)
  assert.equal(bright(), !lamp.lit)
  const was = lamp.lit
  lamp.kind.use(lamp, w)
  assert.equal(lamp.lit, !was)
  run('', 2)
  assert.equal(bright(), was)
})

test('The lantern is seen from its seat on the terrace, and held up to the hatch', () => {
  const { run, who, w } = stand(176, 32)
  const it = who('lantern:thumbnail')
  run('', 60)
  assert.ok(!w.found.has('lantern:thumbnail'))
  assert.ok(painted(it, w).length >= 3)
  run('down', 700)
  assert.ok(w.found.has('lantern:thumbnail'))
  assert.ok(it.raised > 0.9 && it.dir > 0)
})

const passers = [
  ['frame', 178, 32],
  ['stilt', 206, 51],
  ['four1', 214, 52],
  ['four2', 214, 52],
  ['ride-home', 178, 32],
]
for (const reduced of [false, true])
  test('All that passes is in the picture ' + (reduced ? 'without motion' : 'with motion'), () => {
    for (const [name, col, floor] of passers) {
      const game = stand(Number(col), Number(floor))
      const { run, w } = game
      w.reduced = reduced
      const it = only(game, name)
      let most = 0
      run('', 120 * 14, () => {
        if (it.here && w.ticks % 60 === 0) most = Math.max(most, painted(it, w).length)
        return false
      })
      assert.ok(most > 2, name + ' ' + most)
    }
  })

test('Whoever sits still for long sees the sun wink once, and not on the lawn', () => {
  for (const [col, floor, winks] of [
    [214, 52, true],
    [46, 54, false],
  ]) {
    const { run, land: own } = stand(Number(col), Number(floor))
    let shut = 0
    run('down', 120 * 24, () => {
      shut = Math.max(shut, own.state.wink ?? 0)
      return false
    })
    assert.equal(shut === 1, winks, col + ' ' + shut)
    assert.equal(own.state.wink ?? 0, 0)
  }
})

test('Somebody in the rock comes to be under her when she sits, and never leaves the rock', () => {
  const { run, thing, h } = stand(222, 52)
  const it = thing('swimmer')
  run('', 240)
  run('down', 120 * 12)
  assert.ok(Math.abs(it.x - h.x) < 40, it.x + ' ' + h.x)
  run('', 10)
  let [least, most] = [Infinity, -Infinity]
  run('left', 120 * 20, () => {
    least = Math.min(least, it.y - 40)
    most = Math.max(most, it.y + 40)
    return false
  })
  const row = (y) => (y - corner[1]) / 16
  assert.ok(row(least) > 52.9 && row(most) < 67, row(least) + ' ' + row(most))
  const [left, right] = [it.homeX - it.span - 100, it.homeX + it.span + 100]
  for (let c = (left - corner[0]) >> 4; c <= (right - corner[0]) >> 4; c++)
    for (let r = 53; r < 64; r++) assert.ok('#&'.includes(fine[r][c]), c + ',' + r)
})

test('Off the last rock the awning throws her back up to it', () => {
  const { run, h } = stand(38, 50)
  run('left', 400, () => h.vy < -300)
  assert.ok(h.vy < -300)
  run('', 40)
  run('right', 70)
  run('', 120)
  assert.ok(h.ground && h.y <= at(0, 58).y, String((h.y - corner[1]) / 16))
})

test('The kiln burns as high over the floor as the rope beside it needs', () => {
  const { thing, w } = stand(146, 56)
  const it = thing('kiln')
  const light = it.kind.light(it, w)
  assert.deepEqual(light, { x: at(149, 56).x, y: at(149, 56).y - 50, radius: 150 })
  assert.equal(block, 32)
})
