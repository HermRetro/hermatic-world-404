import assert from 'node:assert/strict'
import test from 'node:test'
import '../../src/lands/books/index.js'
import { open } from '../helpers/land.mjs'
import { prompts } from '../../src/lands/words.js'
import { keep } from '../../src/lands/index.js'
import { bench } from '../../src/lands/blank/parts/beyond.js'

// Who lives on the sheet, what there is to find, and what one only sees by doing nothing.
const [left, top] = [-1360, -1916]
const place = (col, row) => ({ x: left + col * 16, y: top + row * 16 })
const front = 2 * (left + 1600) - bench.x

function stand(col, row, more = {}) {
  const world = open('blank', { ...place(col, row), ...more })
  const { h, w, land, run } = world
  w.recount(more.visits ?? {})
  w.reduced = !!more.calm
  run('', 30)
  return {
    ...world,
    state: land.state,
    to: (keys, x, most = 2400) => run(keys, most, () => Math.abs(h.x - x) < 4),
    put(c, r) {
      Object.assign(h, { ...place(c, r), vx: 0, vy: 0 })
      run('', 30)
    },
    /** A level line, as if she had walked there. */
    draw(row, from, to) {
      for (let c = from; c <= to; c++) {
        land.state.line.draw(c, row, 1)
        land.state.threads.add(c, row, 1)
      }
    },
    /** Saves and comes back on another day. */
    again(at = [(h.x - left) / 16, (h.y - top) / 16]) {
      const saved = JSON.parse(JSON.stringify(keep(w)))
      return stand(...at, { ...more, found: saved.found, kept: saved.kept.blank, visits: saved.visits })
    },
  }
}
const cloaked = (world) => {
  world.put(97, 37)
  world.run('use')
  world.run('', 60)
  assert.ok(world.state.cloak.on)
}

// ---- the light behind the paper

test('Behind the paper a light comes to meet her, and lifts when she sits down at the bench', () => {
  const world = stand(143, 37)
  const { h, w, land, thing, to, run } = world
  const light = thing('light-behind')
  assert.ok(to('left', front + 90))
  assert.ok(light.power > 0.9 && Math.abs(light.x - (front - 90)) < 30, 'as far away on the other side')
  assert.ok(to('left', front))
  run('', 40)
  assert.ok(!w.on(land, 'sat'))
  run('down', 480)
  assert.ok(h.sit > 3)
  assert.ok(w.on(land, 'sat') && light.lifted === 1)
  run('', 10)
  assert.ok(to('left', front - 300))
  run('', 120)
  assert.equal(light.power, 0)
  // Once is enough.
  const later = world.again([143, 37])
  later.to('left', front)
  assert.equal(later.thing('light-behind').power, 0)
})

test('Whoever walks past the light meets it again on the next visit, not on the same', () => {
  const world = stand(143, 37)
  assert.ok(world.to('left', front - 260))
  world.put(143, 37)
  world.to('left', front)
  assert.equal(world.thing('light-behind').power, 0)
  const later = world.again([143, 37])
  later.to('left', front + 40)
  assert.ok(later.thing('light-behind').power > 0.9)
})

test('Behind, her shadow comes along: it sits down if she did, and else goes by', () => {
  for (const sat of [true, false]) {
    const world = stand(97, 37, { found: sat ? ['on:blank/sat'] : [] })
    world.draw(37, 100, 160)
    cloaked(world)
    const shadow = world.thing('her-shadow')
    assert.ok(world.to('left', bench.x + 60))
    assert.ok(shadow.power > 0.9 && shadow.x < bench.x)
    world.to('left', bench.x + 20)
    world.run('', 200)
    world.run('down', 100)
    assert.equal(!!shadow.seated, sat)
    assert.equal(shadow.up, 1)
    world.run('', 30)
    world.to('left', bench.x - 210)
    world.run('', 200)
    assert.equal(shadow.power, 0)
  }
})

test('At the bench behind a lifted light is answered from very far away, and that is kept', () => {
  const world = stand(97, 37)
  const { w, run, to, events } = world
  world.draw(37, 100, 160)
  cloaked(world)
  assert.ok(to('left', bench.x))
  run('', 400)
  assert.ok(!w.found.has('lantern:blank'), 'not by itself')
  run('down', 340)
  assert.ok(!w.found.has('lantern:blank'))
  run('down', 80)
  assert.ok(w.found.has('lantern:blank'))
  assert.ok(events.includes('found'))
  assert.match(w.beside.text, /to the right/)
  assert.ok(world.again().w.found.has('lantern:blank'))
})

// ---- squares, and what belongs in a hole

test('One of the birds is square: it stays when the others fly, and comes to whoever sits still', () => {
  const world = stand(160, 40)
  world.put(160, 17.8)
  const { w, run, to, thing } = world
  const birds = thing('birds')
  assert.equal(birds.birds.length, 3)
  assert.ok(to('left', left + 151 * 16))
  run('', 60)
  assert.ok(birds.away)
  const square = thing('square:blank-2') ?? world.land.things.find((it) => it.art === 'blank-2')
  assert.equal(Math.round(square.y), top + 18 * 16)
  run('down', 1500)
  assert.ok(w.found.has('square:blank-2'))
  run('', 10)
  to('right', left + 166 * 16)
  run('', 2600)
  assert.ok(!birds.away && birds.birds.every((bird) => !bird.up))
  const later = world.again([160, 40])
  later.run('', 60)
  assert.equal(later.thing('birds').birds.length, 3 + 1)
})

test('Whoever comes from the harbour finds the square bird still on the Wire', () => {
  const { land, run, to } = stand(192, 40)
  const bird = land.things.find((it) => it.art === 'blank-2' && it.mode)
  run('', 240)
  assert.ok(to('left', left + 172 * 16))
  run('', 60)
  assert.equal(Math.round(bird.y), top + 18 * 16)
})

test('With its tooth back the Stamp is whole, and the visit after there is an envelope for her', () => {
  const world = stand(143, 37, { found: ['with:blank-1', 'square:blank-1'] })
  const { w, run, to } = world
  run('', 200)
  to('left', left + 141 * 16)
  run('', 700)
  assert.ok(w.found.has('home:blank-1'))
  world.put(119.9, 56)
  assert.ok(!w.meets(world.thing('envelope')), 'the post needs a day')
  const later = world.again([119.9, 56])
  later.run('', 60)
  later.run('use')
  assert.equal(later.w.paper?.id, 'page:envelope')
  assert.ok(later.w.found.has('page:envelope'))
})

test('The pane from the waterworks closes the window, and the light stays on', () => {
  const world = stand(121, 56, { found: ['with:waterworks-3', 'square:waterworks-3'] })
  const evening = world.thing('evening')
  world.run('', 900)
  assert.ok(world.w.found.has('home:waterworks-3'))
  assert.ok(evening.kind.light(evening, world.w).radius > 0)
  const later = world.again()
  const lit = later.thing('evening')
  assert.ok(lit.kind.light(lit, later.w))
})

test('From the ridge of the House a line leads to the red thing at the edge', () => {
  const world = stand(118, 46)
  world.run('left+up', 1500, () => world.w.found.has('odd:blank'))
  assert.ok(world.w.found.has('odd:blank'))
})

test('The leaf hangs on the door, and at the table E still opens the book', () => {
  const world = stand(115.2, 56)
  world.run('use')
  assert.ok(world.w.found.has('page:visitors-10'))
  const table = stand(118, 56)
  table.run('use')
  assert.ok(table.state.desk.open)
})

test('On the old page a girl stands at the window of the Room and waves', () => {
  const world = stand(45.5, 56, { gear: ['handheld'] })
  assert.ok(world.thing('room-window') && world.thing('girl:blank'))
  world.h.dir = -1
  world.run('use', 500)
  assert.ok(world.h.old)
  assert.ok(world.w.found.has('girl:blank'))
  // Met before, she only looks up, and the game goes on.
  const later = stand(48, 56, { gear: ['handheld'], found: ['girl:blank'] })
  later.run('left+use', 200)
  later.run('use', 200)
  assert.ok(later.h.old)
})

// ---- the hour in the Nought

test('At night whoever sits in the Nought sees a ring on the lake, and by day nobody does', () => {
  for (const [hour, wanted] of [
    [23.5, true],
    [12, false],
  ]) {
    const world = stand(22.5, 36)
    world.w.hour = () => hour
    world.run('down', 700)
    assert.equal(world.w.on(world.land, 'seat'), wanted, 'at ' + hour)
    assert.equal(world.thing('seat').shown, wanted ? 1 : 0)
  }
})

// ---- by doing nothing

test('While she keeps still something gnaws a hole, through the sheet, and it stays', () => {
  const world = stand(126, 56)
  const { state, run, w, h } = world
  run('', 300)
  assert.equal(state.holes.length, 0)
  run('', 700)
  assert.equal(state.holes.length, 1)
  assert.ok(world.thing('worm').at)
  // The same hole serves the second time.
  run('right', 20)
  run('', 1200)
  assert.equal(state.holes.length, 1)
  const later = world.again()
  assert.equal(later.state.holes.length, 1)
  later.run('', 60)
  const eye = later.w.target(later.h)
  assert.equal(eye?.label, 'Look')
  assert.ok(h && w)
})

test('The worm leaves the light behind the paper alone, and the paper at the bench', () => {
  for (const found of [[], ['on:blank/sat', 'blank/light-behind']]) {
    const world = stand(143, 37, { found })
    assert.ok(world.to('left', front))
    world.run('down', 480)
    world.run('', 1500)
    assert.equal(world.state.holes.length, 0)
  }
})

test('The worm leaves enough of the sheet', () => {
  const world = stand(124, 56)
  world.state.holes = Array.from({ length: 9 }, (_, n) => 1200 * (100 + n * 20) + 900)
  world.run('', 1500)
  assert.equal(world.state.holes.length, 9)
})

test('The hump in the floor stands up as somebody she knows', () => {
  const world = stand(160, 56)
  const doodle = world.thing('doodle')
  world.run('', 1500, () => doodle.form)
  assert.equal(doodle.form, 'she')
  world.run('', 600)
  assert.equal(doodle.form, 'she', 'as long as she does nothing')
  world.run('left', 30)
  world.run('', 900, () => !doodle.form)
  assert.equal(doodle.form, null)
})

test('Silverfish run from her feet and gather round them once she keeps still', () => {
  const world = stand(70, 56)
  const fish = world.thing('silverfish').all.filter((one) => one.floor.from > left + 60 * 16)
  world.run('', 1600)
  assert.ok(fish.every((one) => Math.abs(one.x - world.h.x) < 40))
  world.run('right', 60)
  assert.ok(fish.every((one) => Math.abs(one.x - world.h.x) > 24))
})

// ---- the Cat

test('The Cat lets itself be stroked once, and moves into a hat', () => {
  const world = stand(149, 40, { found: ['on:blank/cat-up'] })
  world.put(147.3, 17.8)
  const { run, thing, w } = world
  const cat = thing('cat')
  assert.equal(w.target(world.h)?.label, prompts.touch)
  run('use')
  assert.ok(cat.fond > 0)
  const hat = thing('hat')
  world.put(148, 17.8)
  Object.assign(hat, { x: cat.x + 30, y: cat.y - 1 })
  cat.wants = true
  run('', 60)
  assert.equal(cat.in, hat)
  w.carried = hat
  run('', 5)
  assert.equal(cat.in, null)
})

test('Nobody sees the Cat change its place, and with the Chair at the table it has the Chair', () => {
  const found = ['on:blank/cat-up', 'on:blank/chair']
  const world = stand(118, 56, { found })
  const chair = world.thing('chair')
  Object.assign(chair, { x: left + 118 * 16 - 24, y: top + 56 * 16 })
  world.run('', 30)
  const cat = world.thing('cat')
  assert.ok(Math.abs(cat.y - (top + 18 * 16)) < 1)
  world.put(180, 40)
  world.run('', 90)
  world.put(35, 56)
  world.run('', 90)
  assert.ok(Math.abs(cat.x - (left + 98 * 16)) < 4, 'at the hooks while she is behind')
})

// ---- everything that looks as if it would answer

const answers = [
  ['house-bell', 114, 56],
  ['barrel', 124, 56],
  ['chimney', 121, 48],
  ['loose-corner', 153, 43],
  ['printed-fish', 151, 37],
  ['sock', 158, 18],
  ['kite-string', 160, 13],
  ['back-of-stamp', 56, 37],
  ['thread', 65, 56],
  ['gold-paint', 187, 40],
  ['plumb', 180, 44],
  ['plumb-west', 12, 44],
]
for (const calm of [false, true])
  test('Whatever looks as if it would answer, answers' + (calm ? ', also without motion' : ''), () => {
    const world = stand(124, 56, { calm })
    const drawing = brushOfNothing()
    for (const [name, col, row] of answers) {
      const one = world.thing(name)
      assert.ok(one, name)
      Object.assign(world.h, { ...place(col, row), x: one.x, vx: 0, vy: 0 })
      const event = one.kind.use(one, world.w, world.h)
      assert.equal(event, 'operate')
      for (const ticks of [1, 60, 600]) {
        world.run('', ticks)
        one.kind.paint?.(one, drawing, world.w, world.w.time)
      }
    }
  })

/** Takes any picture and shows it to nobody. */
function brushOfNothing() {
  const ctx = new Proxy({}, { get: () => () => ctx, set: () => true })
  const whole = (...all) => assert.ok(all.slice(1).every((n) => n === undefined || Number.isFinite(n)))
  return { ctx, d: whole, disk: whole, line: whole }
}

test('Whoever dips a foot in the gold leaves golden steps, and not for ever', () => {
  const world = stand(188.5, 40)
  const tin = world.thing('gold-paint')
  world.to('left', tin.x + 4)
  world.run('', 20)
  world.run('use')
  world.to('left', left + 172 * 16)
  assert.ok(tin.prints.length > 6 && tin.prints.length <= 14)
})

// ---- small things to touch

test('Whoever knocks at a pale mark in the white is heard inside, and it is knocked back twice', () => {
  const world = stand(126.5, 56)
  const mark = world.thing('mark-overflow')
  assert.equal(world.w.target(world.h).it, mark)
  world.run('use')
  const heard = []
  const { noise } = world.w
  world.w.noise = (name, ...more) => (heard.push(name), noise(name, ...more))
  world.run('', 180)
  assert.ok(mark.since > 0)
  world.run('', 240)
  assert.equal(heard.filter((name) => name === 'knock-back').length, 2)
  assert.ok(mark.since === null)
})

test('What the painters left behind answers, each at its own place', () => {
  const places = {
    gilded: [180, 56],
    pots: [190.6, 57],
    swept: [187.4, 57],
    coat: [172, 57],
    'lunch-tin': [194, 48],
    'crate-star': [4, 57],
    stitches: [18, 56],
    sand: [7, 40],
  }
  for (const [id, [col, row]] of Object.entries(places)) {
    const world = stand(col, row)
    const it = world.thing(id)
    assert.equal(world.w.target(world.h)?.it, it, id)
    world.run('use')
    assert.equal(it.times, 1, id)
    world.run('', 400)
    assert.ok(it.told, id)
  }
})

test('Every room of the sheet has something that answers a hand', () => {
  const { land } = stand(118, 56)
  const rooms = new Map()
  for (const it of land.things) {
    if (!it.kind.use) continue
    const [col, row] = [(it.x - left) / 16, (it.y - 1 - top) / 16]
    if (row < 0 || row >= 60) continue
    const name = Math.floor(col / 40) + ',' + Math.floor(row / 20)
    rooms.set(name, (rooms.get(name) ?? 0) + 1)
  }
  for (let u = 0; u < 5; u++) for (let v = 0; v < 3; v++) assert.ok(rooms.get(u + ',' + v), u + ',' + v)
})
