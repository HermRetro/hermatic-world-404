import assert from 'node:assert/strict'
import { inspect } from 'node:util'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { beginLights } from '../../../src/lighting/lights.js'
import bench from '../benches/behind.js'
import { Sheet } from '../../../tools/lands/sheet.mjs'
import * as far from '../../../src/lands/kit/behind/index.js'
import { look } from '../../helpers/look.js'
import { slow } from '../../helpers/slow.mjs'
import { begin, patience } from '../../../src/lands/kit/paint/patience.js'
import { setTime } from '../../../src/nature/simulation.js'

const [left, top] = [48000, 6404]
const floor = top + 17 * 16
const wall = '#'.repeat(40)
const air = '.'.repeat(40)
const map = [wall, ...Array(16).fill(air), wall, wall, wall].join('\n')
const rooms = [0, 1, 2, 3].map((n) => ({ at: [n, 0], name: 'room ' + n, map }))
const second = 120

/** Two and a half thousand pixels of level floor with somebody behind it. */
function den(plan, { x = left + 320, found, dark = 0 } = {}) {
  const layers = [{ name: 'on', depth: 0.6, y: floor }]
  const land = far.withBackdrop({ id: 'den', at: [left, top], look, rooms, dark }, { layers, ...plan })
  const game = open(land, { x, y: floor, found })
  const { far: back, close } = game.land.state.behind
  const cast = [...back, ...close]
  const who = (name) => cast.find((it) => it.name === name)
  return { ...game, cast, who }
}

/** Something that comes, stays a moment and goes. It says when. */
const visitor = (id, comes, more = {}, act = {}) => ({
  act: {
    name: 'visitor',
    passes: true,
    step(it) {
      if (it.age > 2) it.over = true
    },
    paint() {},
    ...act,
  },
  id,
  comes,
  ...more,
})

/** Runs on and writes down who came at which step. */
function diary({ cast, w, run }, keys, steps) {
  const lines = []
  const was = new Set(cast.filter((it) => it.here))
  run(keys, steps, () => {
    for (const it of cast) {
      if (it.here && !was.has(it)) lines.push(w.ticks + ' ' + it.name)
      if (it.here) was.add(it)
      else was.delete(it)
    }
    return false
  })
  return lines
}

const came = (lines, name) => lines.filter((line) => line.endsWith(' ' + name)).length

test('The same walk meets the same things, down to the step', () => {
  const walk = () => {
    const game = open(bench, { x: left + 300, y: top + 200 })
    const { far: back, close } = game.land.state.behind
    const all = { ...game, cast: [...back, ...close] }
    const lines = ['', 'right', '', 'left', ''].flatMap((keys) => diary(all, keys, 12 * second))
    return { lines, places: all.cast.map((it) => it.name + ' ' + it.x).join() }
  }
  const one = walk()
  const two = walk()
  assert.ok(one.lines.length > 2, one.lines.join())
  assert.ok(one.lines.join() === two.lines.join())
  assert.ok(one.places === two.places)
})

test('What comes once never comes again, not even in the next game', () => {
  const plan = { actors: [visitor('one', { once: true, rest: 1 }, { sets: 'over' })], silence: 1 }
  const game = den(plan)
  assert.equal(came(diary(game, '', 60 * second), 'one'), 1)
  assert.ok(game.w.on(game.land, 'over'))
  const next = den(plan, { found: [...game.w.found] })
  assert.equal(came(diary(next, '', 60 * second), 'one'), 0)
  assert.ok(next.w.on(next.land, 'over'))
})

test('What comes once and was cut short still leaves its signal', () => {
  const plan = { actors: [visitor('one', { once: true }, { sets: 'over' })] }
  const game = den(plan)
  game.run('', 20 * second, () => game.who('one').here)
  assert.ok(!game.w.on(game.land, 'over'))
  const next = den(plan, { found: [...game.w.found] })
  assert.ok(next.w.on(next.land, 'over'))
})

test('Two large things are never there at once, and silence follows each', () => {
  const large = { large: true }
  const actors = ['a', 'b', 'c'].map((id) => visitor(id, { rest: 1 }, {}, large))
  const game = den({ actors, silence: 10 })
  let most = 0
  let gone = -99
  let shortest = 99
  let before = 0
  game.run('', 120 * second, () => {
    const here = game.cast.filter((it) => it.here).length
    if (here > before && gone > 0) shortest = Math.min(shortest, game.w.time - gone)
    if (here < before) gone = game.w.time
    most = Math.max(most, here)
    before = here
    return false
  })
  assert.equal(most, 1)
  assert.ok(shortest > 9.99 && shortest < 12, String(shortest))
})

test('Something small keeps its distance too, but what waits for a signal answers at once', () => {
  const game = den({
    actors: [visitor('small', { rest: 1 }), visitor('answer', { when: 'called', after: 0 })],
  })
  game.run('', 20 * second, () => game.who('small').here)
  game.run('', 20 * second, () => !game.who('small').here)
  const ended = game.w.time
  game.run('', second)
  assert.ok(!game.who('answer').here)
  game.w.set(game.land, 'called', true)
  game.run('', second / 2)
  assert.ok(game.who('answer').here)
  game.run('', 30 * second, () => game.who('small').here)
  assert.ok(game.w.time - ended > 7)
})

test('A room has to be the one she is in', () => {
  const game = den({ actors: [visitor('there', { rooms: 'room 1', rest: 5 })] })
  assert.equal(came(diary(game, '', 20 * second), 'there'), 0)
  game.run('right', 20 * second, () => game.h.x > left + 700)
  assert.equal(came(diary(game, '', 3 * second), 'there'), 1)
})

test('Quiet things wait until she sits still', () => {
  const game = den({ actors: [visitor('shy', { quiet: 1 })] })
  assert.equal(came(diary(game, '', 10 * second), 'shy'), 0)
  assert.equal(came(diary(game, 'down', 8 * second), 'shy'), 1)
})

test('Some only come when it is dark, late or raining', () => {
  const actors = [
    visitor('dark', { dark: 0.6 }),
    visitor('late', { hour: [22, 4] }),
    visitor('rain', { weather: ['rain', 'storm'] }),
  ]
  const met = (hour, weather, dark = 0) => {
    const game = den({ actors }, { dark })
    setTime(game.g.world, { hour, weather })
    const lines = diary(game, '', 40 * second)
    return actors
      .filter(({ id }) => came(lines, id))
      .map(({ id }) => id)
      .join()
  }
  assert.equal(met(12, 'clear'), '')
  assert.equal(met(12, 'storm'), 'rain')
  assert.equal(met(23, 'clear'), 'late')
  assert.equal(met(2, 'clear'), 'late')
  assert.equal(met(12, 'clear', 0.9), 'dark')
})

test('One comes only behind her back', () => {
  const plan = { actors: [visitor('back', { facing: 'away' }, { x: left + 420 })] }
  const facing = den(plan)
  facing.run('right', 2)
  assert.equal(came(diary(facing, '', 10 * second), 'back'), 0)
  const away = den(plan)
  away.run('left', 2)
  assert.equal(came(diary(away, '', 10 * second), 'back'), 1)
})

test('Everybody behind a land goes by the visits of the land, however often she passes them', () => {
  const plan = { actors: [visitor('third', { from: 3 }, { x: left + 320 })] }
  const { w, h, run, who } = den(plan)
  run('', 5)
  assert.equal(w.visits('den'), 1)
  const gone = () => Math.abs(h.x - (left + 320)) > 420
  for (let n = 0; n < 3; n++) {
    run('right', 9 * second, gone)
    run('left', 9 * second, () => !gone())
    run('left', second)
  }
  assert.ok(who('third').near && !who('third').shown)
  w.visits = () => 3
  run('', 5 * second)
  assert.ok(who('third').shown > 0 || who('third').again > 0)
  assert.ok([...w.found].every((name) => !name.includes('#')))
})

test('The door stands a little wider open each time, and in the end it is open', () => {
  const stages = []
  for (let n = 1; n < 5; n++) {
    const actors = [far.door({ x: left + 320, stages: 3, id: 'door', sets: 'opened' })]
    const { w, land, run, who } = den({ actors })
    w.visits = (id) => (id === 'den' ? n : 0)
    run('', second)
    stages.push(who('door').stage)
    assert.equal(!!w.on(land, 'opened'), n === 4)
  }
  assert.deepEqual(stages, [0, 1, 2, 3])
})

test('What the world has a name for is saved under it, everything else under its land', () => {
  const once = { once: true, after: 0 }
  const { w, run } = den({ actors: [visitor('moon:den', once), visitor('one', { ...once, rest: 1 })] })
  run('', 60 * second)
  assert.ok(w.found.has('moon:den') && w.found.has('den/behind/one'))
  assert.ok(!w.found.has('den/behind/moon:den'))
})

test('The keeper of the lamp answers as many times as she was called, and one number is the right one', () => {
  const plan = {
    actors: [far.signaller({ x: left + 320, count: 3, id: 'watch', sets: 'answered' })],
  }
  const game = den(plan)
  const { w, run, land } = game
  const call = (times) => {
    for (let n = 0; n < times; n++) {
      w.call('knock', game.h.x, game.h.y)
      run('', second / 3)
    }
    run('', 6 * second)
  }
  run('', second)
  call(2)
  assert.ok(!w.on(land, 'answered'))
  call(3)
  assert.ok(w.on(land, 'answered'))
  const next = den(plan, { found: [...w.found] })
  assert.ok(next.w.on(next.land, 'answered'))
})

test('The machine works only while she looks away, and it finishes', () => {
  const game = den({
    actors: [far.shyworks({ x: left + 420, need: 3, id: 'works', sets: 'finished' })],
  })
  game.run('right', 2)
  game.run('', 8 * second)
  assert.equal(game.who('works').gauge, 0)
  game.run('left', 2)
  game.run('', 8 * second)
  assert.equal(game.who('works').gauge, 1)
  assert.ok(game.w.on(game.land, 'finished'))
})

test('The copycat does what she did half a second ago', () => {
  const game = den({ actors: [far.copycat({ x: left + 320 })] })
  const it = game.cast[0]
  game.run('', second)
  const start = it.x
  game.run('right', 50)
  assert.ok(it.x === start)
  game.run('right', 50)
  assert.ok(it.x > start)
  game.run('', 9)
  const later = it.x
  game.run('', 30)
  assert.ok(it.x > later)
})

test('A copycat that is not late is a reflection', () => {
  const game = den({ actors: [far.copycat({ x: left + 320, late: 0 })] })
  const it = game.cast[0]
  game.run('', second)
  const start = it.x
  game.run('right', 6)
  assert.ok(it.x > start)
})

test('A copycat on a wall goes down it while she goes right, and keeps to the wall', (t) => {
  const { OffscreenCanvas: original } = globalThis
  globalThis.OffscreenCanvas = Sheet
  t.after(() => (globalThis.OffscreenCanvas = original))
  for (const wall of [1, -1]) {
    const game = den({ actors: [far.copycat({ x: left + 320, wall, span: 40 })] })
    const [it] = game.cast
    const drawn = () => {
      let at = null
      const ctx = { drawImage: (image, x, y) => (at = [x, y]) }
      it.act.paint(it, { ctx, d() {} }, { w: game.w, foot: floor, shine() {} })
      return at
    }
    game.run('', second)
    const [x, y] = drawn()
    game.run('right', second)
    game.run('', second)
    assert.equal(drawn()[0], x)
    assert.equal(Math.sign(drawn()[1] - y), wall)
  }
})

test('Eyes shut when something is loud', () => {
  const game = den({ actors: [far.eyes({ x: left + 320, y: floor - 60 })] })
  const it = game.cast[0]
  const open = () => it.lids.reduce((sum, lid) => sum + lid, 0)
  game.run('', 25 * second)
  assert.ok(open() > 0)
  game.w.call('thud', game.h.x, game.h.y)
  game.run('', 2 * second)
  assert.ok(open() === 0)
})

test('The city goes dark on the side she walks to', () => {
  const layers = [{ name: 'on', depth: 0.6, y: floor, art: far.city() }]
  const game = den({ layers, actors: [far.blackout({ comes: { after: 0 } })] })
  const it = game.cast[0]
  game.run('', 2 * second, () => it.here)
  const { from, to } = it
  game.run('right', 3 * second)
  assert.ok(it.to > to + 100)
  assert.ok(it.from === from)
})

test('The train stops with somebody at the window behind the hint', () => {
  const hint = { x: left + 360, y: floor }
  const game = den({ actors: [far.train({ hint, comes: { after: 0 } })] })
  const it = game.cast[0]
  assert.ok(game.run('', 50 * second, () => it.waits > 0))
  const { x } = it
  game.run('', 3 * second)
  assert.ok(it.x === x)
  assert.ok(game.run('', 60 * second, () => !it.here))
})

const all = {
  strider: {},
  leviathan: { y: floor - 90 },
  threader: { x: left + 220, y: floor - 90, to: { x: left + 420, y: floor - 60 } },
  train: {},
  dropout: { x: left + 320, y: floor - 60 },
  arrow: { x: left + 320, y: floor - 60, hint: { x: left + 380, y: floor } },
  blackout: {},
  beast: {},
  legs: {},
  leaves: {},
}

test('Whoever comes also goes, with reduced motion as well', () => {
  for (const [name, options] of Object.entries(all))
    for (const reduced of [false, true]) {
      const one = far[name]({ ...options, comes: { after: 0, rest: 999 } })
      const layers = [{ name: 'on', depth: 0.6, y: floor, art: far.city() }]
      const front = ['beast', 'legs', 'leaves'].includes(name)
      const game = den({ layers, actors: front ? [] : [one], front: front ? [one] : [] })
      game.g.world.reduced = reduced
      const [it] = game.cast
      assert.ok(
        game.run('', 3 * second, () => it.here),
        name + ' did not come',
      )
      const { x } = it
      if (reduced) {
        game.run('', 2 * second)
        assert.ok(it.x === x, name + ' moves with reduced motion')
      }
      assert.ok(
        game.run('', 90 * second, () => !it.here),
        name + ' stays, reduced: ' + reduced,
      )
    }
})

test('Printing somebody behind the world does not print the world', () => {
  const game = open(bench, { x: left + 300, y: top + 200 })
  for (const it of game.land.state.behind.far) assert.ok(inspect(it).length < 6000, it.name)
})

test('A layer that shows itself in part shows whoever is in it in part, and when it is away nobody', () => {
  const drawn = []
  let much = 1
  const ctx = { save() {}, restore() {}, translate() {}, globalAlpha: 1 }
  const spec = visitor('sun', undefined, {}, { paint: () => drawn.push(ctx.globalAlpha) })
  const layers = [{ name: 'on', depth: 0.6, y: floor, shows: () => much }]
  const { w, land, run } = den({
    layers,
    actors: [{ ...spec, on: 'on', act: { ...spec.act, step() {} } }],
  })
  run('', 5)
  const scene = { ox: left, oy: top, W: 600, H: 320, t: 1, w, land }
  for (much of [1, 0.25, 0]) land.def.look.backdrop(ctx, scene)
  assert.deepEqual(drawn, [1, 0.25])
})

test('A layer goes by as fast as it is told to, or as far as the land says', () => {
  const none = () => {}
  const ctx = { save: none, restore: none, translate: none, fillRect: none, clearRect: none }
  class Sheet {
    constructor(width, height) {
      Object.assign(this, { width, height, getContext: () => ({ ...ctx, canvas: this }) })
    }
  }
  const { OffscreenCanvas: before } = globalThis
  globalThis.OffscreenCanvas = /** @type {any} */ (Sheet)
  const art = { period: 1000, up: 50, down: 50, *paint() {} }
  let gone = 0
  /** Where the seam of the strip lies in the picture. */
  const seam = (drift, t) => {
    const { w, land } = den({ layers: [{ name: 'on', depth: 0.6, y: floor, drift, art }] })
    const at = []
    const drawImage = (_, from, ...more) => from === 0 && at.push(more[3])
    land.def.look.backdrop({ ...ctx, drawImage }, { ox: left, oy: top, W: 1000, H: 320, t, w, land })
    return at[0]
  }
  assert.equal(seam(7, 10) - seam(0, 10), 70)
  gone = 33
  assert.equal(seam(() => gone, 10) - seam(0, 10), 33)
  assert.equal(
    seam(() => gone, 90),
    seam(() => gone, 10),
    'time alone does not move it',
  )
  globalThis.OffscreenCanvas = before
})

test('A name that is not there is said clearly', () => {
  assert.throws(() => den({ actors: [far.sleeper({ on: 'nowhere' })] }), /no layer nowhere/)
  assert.throws(() => den({ actors: [far.train({ rooms: 'nowhere' })] }), /no room nowhere/)
})

test('Whoever drops into the shaft of the cavern gets out again', () => {
  const { h, run } = open(bench, { x: left + 32 * 16, y: top + 14 * 16 })
  run('', 5)
  const boards = h.y
  run('down', 2)
  run('', second)
  assert.ok(h.y > boards + 40, 'she has dropped')
  const climb = ['right', 'right', 'left', 'left', 'right', 'left']
  for (let n = 0; n < 24 && h.y > boards; n++) {
    run('jump+' + climb[n % climb.length], 40)
    run('', 40)
  }
  assert.ok(h.y <= boards, String(h.y - boards))
})

test('The limb of a bough is not a post through the rooms above it', () => {
  const { act } = far.bough({ x: 0, y: 700 })
  const drawn = []
  const brush = { ctx: {}, d: (...stroke) => drawn.push(stroke) }
  act.paint({ x: 0, y: 700, homeX: 0 }, brush, { top: 0, bottom: 360, t: 0 })
  assert.equal(drawn.length, 0)
})

test('The lamp of something that passes shines where it is seen, and not through the rock before it', () => {
  const lights = []
  const at = { a: 1, d: 1, e: 0, f: 0 }
  const kept = []
  const ctx = {
    globalAlpha: 1,
    canvas: { width: 640, height: 320 },
    save: () => kept.push({ ...at }),
    restore: () => Object.assign(at, kept.pop()),
    translate: (x, y) => Object.assign(at, { e: at.e + x * at.a, f: at.f + y * at.d }),
    scale: (x, y) => Object.assign(at, { a: at.a * x, d: at.d * y }),
    getTransform: () => ({ ...at }),
  }
  // Half of the room is open to the back, and the rest of it has a wall.
  const rows = [wall, ...Array(16).fill(':'.repeat(20) + '.'.repeat(20)), wall, wall, wall].join('\n')
  for (const way of [1, -1]) {
    const cart = far.passing({ on: 'on', way, paint: (b, s) => s.shine(30, -20, 12, '#ffcc87') })
    const layers = [{ name: 'on', depth: 0.6, y: floor }]
    const def = { id: 'den', at: [left, top], look, rooms: [{ at: [0, 0], map: rows }] }
    const { w, land } = open(far.withBackdrop(def, { layers, actors: [cart] }), {
      x: left + 320,
      y: floor,
    })
    const [it] = land.state.behind.far
    it.act.begin(it, w)
    it.shown = 1
    for (const [lit, x] of [
      [1, 100],
      [0, 420],
    ]) {
      beginLights(ctx, lights)
      ctx.translate(-left, -top)
      // Its foot is seen `x` pixels from the left edge of the picture, and its lamp before it.
      it.x = left + x - way * 30 - Math.round((left + 320) * it.layer.depth)
      land.def.look.backdrop(ctx, { ox: left, oy: top, W: 640, H: 320, t: 1, w, land })
      ctx.translate(left, top)
      assert.deepEqual(
        lights.map((one) => one.x),
        lit ? [x] : [],
        `${way} at ${x}`,
      )
    }
  }
})

test('A layer that is not painted yet stops no frame, and comes up once it is there', () => {
  for (const reduced of [false, true]) {
    const page = slow({ price: 5 })
    try {
      const art = {
        period: 640,
        up: 100,
        down: 0,
        *paint() {
          for (let n = 0; n < 40; n++) yield page.spend()
        },
      }
      const behind = far.backdrop({ layers: [{ name: 'on', depth: 0.6, y: floor, art }] })
      const land = { id: 'x', left, top, right: left + 640, bottom: top + 320, rooms: [], state: {} }
      behind.start(land, { visits: () => 0 })
      const w = { time: 1, reduced, hero: { x: left, y: floor } }
      const scene = { ox: left, oy: top, W: 640, H: 320, t: 0, land, w }
      const strengths = []
      for (let n = 0; n < 200; n++) {
        page.copies.length = 0
        const start = page.now()
        w.time += 1 / 60
        begin()
        behind.paint(page.screen.getContext(), scene)
        assert.ok(page.now() - start <= patience.sight + 5, 'a sitting at most over the time it has')
        strengths.push(page.copies[0].at(-1))
      }
      assert.equal(strengths[0], 0)
      assert.equal(strengths.at(-1), 1)
      const between = strengths.filter((part) => part > 0 && part < 1)
      assert.ok(reduced ? between.length === 0 : between.length > 20, `${between.length} on the way`)
    } finally {
      page.end()
    }
  }
})

test('In another room the old distance stays until the new one is painted, and what lives on it waits as well', () => {
  const page = slow({ price: 5 })
  const lived = []
  const art = (name) => ({
    name,
    period: 640,
    up: 100,
    down: 0,
    *paint() {
      for (let n = 0; n < 40; n++) yield page.spend()
    },
    live: (b) => lived.push([name, b.ctx.globalAlpha]),
  })
  try {
    const { w, land } = den({
      layers: [
        { name: 'here', depth: 0.6, y: floor, rooms: [[0, 0]], art: art('here') },
        { name: 'there', depth: 0.6, y: floor, rooms: [[3, 0]], art: art('there') },
      ],
    })
    const scene = { ox: left, oy: top, W: 640, H: 320, t: 0, w, land }
    const frame = () => {
      lived.length = 0
      page.copies.length = 0
      w.time += 1 / 60
      begin()
      land.def.look.backdrop(page.screen.getContext(), scene)
      return Object.fromEntries(lived)
    }
    for (let n = 0; n < 200; n++) frame()
    assert.deepEqual(frame(), { here: 1 })
    scene.ox = left + 3 * 640
    const seen = Array.from({ length: 300 }, frame)
    const begun = seen.findIndex((one) => one.there)
    assert.ok(begun > 1, 'it takes a while to paint')
    for (const one of seen.slice(0, begun)) assert.deepEqual(one, { here: 1 })
    assert.deepEqual(seen.at(-1), { there: 1 })
    assert.ok(
      seen.every((one) => one.here === 1 || one.there === 1),
      'never is there a gap between them',
    )
  } finally {
    page.end()
  }
})
