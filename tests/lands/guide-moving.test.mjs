import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { open } from '../helpers/land.mjs'
import bench, { cornerOf, example, examples, origin, recipes } from './benches/guide-moving.js'

/** She stands on column `col`, in the row over the ground there, of a room beginning at `corner`. */
function play(def, col, row, { corner = [0, 0], gear = [], found = [] } = {}) {
  const [left, top] = [origin[0] + corner[0] * 16, origin[1] + corner[1] * 16]
  const game = open(def, { x: left + col * 16 + 8, y: top + (row + 1) * 16, gear, found })
  const { h, w, land, run } = game
  const at = () => [(h.x - left) / 16, (h.y - top) / 16 - 1]
  const on = (name) => !!w.on(land, name)
  /** Walks or, with `more`, jumps along until her middle is over this column. */
  const go = (goal, more = '', ticks = 900) => {
    const right = goal > at()[0]
    return run((right ? 'right' : 'left') + more, ticks, () =>
      right ? at()[0] >= goal : at()[0] <= goal,
    )
  }
  // Whoever still runs throws what she carries.
  const press = (keys) => {
    run('', 20)
    run(keys, 1)
    run('', 40)
  }
  const use = () => press('use')
  const down = () => press('down+use')
  return { ...game, at, on, go, use, down }
}

const played = {
  twoLevers(g) {
    g.go(5.5)
    g.use()
    assert.ok(g.on('yard') && g.go(21.5), 'through the gate')
    g.use()
    assert.ok(!g.on('yard') && !g.go(12), 'and it is shut behind her')
  },
  heavyPlate(g) {
    g.go(12.5)
    g.run('', 30)
    assert.ok(!g.on('cellar'), 'she alone is too light')
    g.go(6.5)
    g.use()
    assert.ok(g.go(12.5) && g.run('', 60, () => g.on('cellar')), 'with the stone she is not')
    assert.ok(g.go(24))
  },
  quickButton(g) {
    g.go(5.5)
    g.use()
    assert.ok(g.go(31.5), 'in time')
    assert.ok(g.run('', 600, () => !g.on('bank')))
    assert.ok(!g.go(20, '', 200), 'then it is shut')
    g.go(31.5)
    g.use()
    assert.ok(g.go(10), 'and opens from within')
  },
  calledLift(g) {
    g.go(9.4)
    g.run('', 20)
    g.use()
    assert.ok(
      g.run('', 400, () => g.at()[1] < 6.1),
      'up',
    )
    assert.ok(g.go(20))
    g.go(9.4)
    g.use()
    assert.ok(
      g.run('', 400, () => g.at()[1] > 11.9),
      'and down',
    )
  },
  weakFloor(g) {
    assert.ok(g.go(17) && g.go(7), 'it bears her alone')
    g.go(5.5)
    g.use()
    g.go(13.5, '', 300)
    assert.ok(
      g.run('', 300, () => g.at()[1] > 13.9),
      'with the stone she goes down',
    )
    if (g.w.carried) g.down()
    g.go(17)
    g.go(20.5, '+jump')
    assert.ok(
      g.run('jump', 500, () => g.at()[1] < 6.1 && g.h.ground),
      'the spring brings her back',
    )
  },
  scale(g) {
    const pan = g.thing('grain-pan')
    g.run('', 300)
    g.go(10.5)
    g.use()
    assert.ok(g.on('fetch') && g.run('', 400, () => pan.y > pan.y0 - 2), 'the cord brings it down')
    g.go(15.5)
    assert.ok(g.run('', 900, () => g.at()[1] < 4.1) && g.go(22), 'it lifts her to the ledge')
  },
  threeDials(g) {
    for (const [col, name, face] of [
      [4.5, 'x', 'moon'],
      [8.5, 'y', 'fish'],
      [12.5, 'z', 'key'],
    ]) {
      g.go(col)
      for (let n = 0; n < 8 && g.w.on(g.land, name) !== face; n++) g.use()
      assert.equal(g.w.on(g.land, name), face)
    }
    assert.ok(g.on('vault'))
    g.go(21)
    assert.ok(
      g.run('', 300, () => g.at()[1] > 11.9),
      'down the hatch',
    )
  },
  cordsInOrder(g) {
    const pull = (...cols) => cols.forEach((col) => g.go(col) && g.use())
    pull(4.5, 9.5)
    assert.ok(!g.on('belfry') && !g.on('cord-x'), 'a wrong one throws them back')
    pull(9.5, 4.5, 14.5)
    assert.ok(g.on('belfry') && g.go(25))
  },
  batteryAndCable(g) {
    g.go(4.5)
    g.use()
    g.go(12.5)
    g.use()
    assert.ok(g.run('', 300, () => g.on('current')) && g.go(25))
  },
  ringOverPit(g) {
    g.go(9.2)
    g.use()
    assert.ok(
      g.run('', 60, () => g.h.hold),
      'the cable holds',
    )
    const pull = () => (g.h.vx < 0 ? 'left' : 'right')
    for (let n = 0; n < 360; n++) g.run(pull(), 1)
    for (let n = 0; n < 400 && !(g.at()[0] > 18.5 && g.h.vx > 60 && g.h.vy < 0); n++) g.run(pull(), 1)
    g.run('right+jump', 1)
    assert.ok(
      g.run('right', 300, () => g.h.ground && g.at()[0] > 22),
      'across',
    )
  },
  draftShaft(g) {
    g.go(5.5)
    g.use()
    g.go(12.5)
    g.run('jump', 20)
    g.run('', 20)
    assert.ok(
      g.run('jump', 900, () => g.at()[1] < 4.8),
      'the air lifts her',
    )
    assert.ok(g.go(20, '+jump'))
  },
  beltThroughHole(g) {
    g.go(3.5, '', 100)
    g.use()
    g.go(8, '', 400)
    g.use()
    assert.ok(
      g.run('', 1200, () => g.on('parcel-in')),
      'the crate lies on the plate',
    )
    g.go(12)
    g.go(14, '+jump', 200)
    g.run('', 40)
    assert.ok(g.go(25), 'and the way above is open')
  },
  keptShrine(g) {
    g.go(5.5)
    g.use()
    g.go(13.5)
    g.use()
    assert.ok(g.on('moths') && !g.w.carried && g.go(26))
  },
  cabinOverPit(g) {
    g.go(4.5)
    g.use()
    g.run('', 400)
    g.use()
    g.run('', 400)
    g.go(9.5)
    g.use()
    g.run('', 400)
    assert.ok(g.at()[0] > 21 && g.go(26.5), 'across')
    g.use()
    assert.ok(
      g.run('', 400, () => g.thing('cabin').out === 0),
      'and back by itself',
    )
  },
  seesawThrow(g) {
    g.go(11.3)
    g.run('', 30)
    g.use()
    assert.ok(
      g.run('', 300, () => g.at()[1] < 4),
      'thrown',
    )
    assert.ok(
      g.run('left', 300, () => g.h.ground && g.at()[1] < 5.1),
      'onto the ledge',
    )
  },
}

const starts = {
  weakFloor: [8, 6],
  threeDials: [2.5, 7],
  scale: [7.5, 10],
  calledLift: [3.5, 12],
  ringOverPit: [3.5, 8],
  draftShaft: [2.5, 12],
  beltThroughHole: [2.2, 9],
  cabinOverPit: [2.5, 9],
  seesawThrow: [9, 12],
}
const gears = { batteryAndCable: ['cable'], ringOverPit: ['cable'], draftShaft: ['umbrella'] }

for (const name of Object.keys(recipes))
  test('Recipe: ' + name, () => {
    const [col, row] = starts[name] ?? [2.5, 8]
    played[name](play(bench, col - 0.5, row, { corner: cornerOf(name), gear: gears[name] }))
  })

// ---- The examples

const carries = (id) => (g) => {
  g.go(7.5)
  g.use()
  assert.ok(g.w.carried === g.thing(id))
  g.go(12)
  g.down()
  assert.ok(!g.w.carried)
}
const throws = (col, sets) => (g) => {
  g.go(col)
  g.use()
  assert.ok(g.on(sets))
}
/** Until she is above this row, or below it. */
const over = (g, row, keys = '', ticks = 600) => g.run(keys, ticks, () => g.at()[1] < row)

const tried = {
  load: carries('pot'),
  crate: carries('box'),
  barrel(g) {
    const barrel = g.thing('barrel')
    const from = barrel.x
    g.go(20)
    assert.ok(barrel.x > from + 100, 'it rolls before her')
  },
  ball(g) {
    assert.ok(g.go(22) && g.run('right', 300, () => g.on('open')), 'pushed onto the plate')
  },
  stone(g) {
    g.go(7.5)
    g.use()
    g.go(14.5)
    g.down()
    g.go(20)
    assert.ok(g.on('open'))
  },
  hatbox: carries('hatbox'),
  chair: carries('chair'),
  gnome: carries('gnome'),
  jar(g) {
    g.go(7.5)
    g.use()
    g.go(12)
    g.run('right+jump', 30)
    g.run('right+use', 1)
    g.run('', 200)
    assert.ok(g.thing('jam').broken, 'thrown it breaks')
  },
  lantern: carries('lantern'),
  loaf: carries('loaf'),
  roadsign: carries('sign'),
  rest(g) {
    g.go(7.5)
    g.use()
    g.go(16)
    g.use()
    assert.ok(g.on('open') && !g.w.carried)
  },
  gate(g) {
    g.go(10.5)
    g.use()
    assert.ok(g.go(25))
  },
  door(g) {
    assert.ok(!g.go(25, '', 300))
    g.use()
    assert.ok(!g.go(25, '', 100), 'barred')
    const inside = play(example('door'), 25, 16)
    inside.go(21.5)
    inside.use()
    assert.ok(inside.go(10))
  },
  hatch(g) {
    g.go(8.5)
    g.use()
    g.go(13)
    assert.ok(g.run('', 200, () => g.at()[1] > 17.5))
  },
  cracked(g) {
    g.go(7.5)
    g.use()
    g.go(15)
    g.run('right+use', 1)
    g.run('', 120)
    assert.ok(g.thing('weak-wall').broken)
    g.go(15)
    assert.ok(g.go(25, '+jump'))
  },
  knockable(g) {
    g.go(12.5)
    for (let n = 0; n < 3; n++) g.use()
    assert.ok(g.run('', 600, () => g.on('answered')))
  },
  weatherDoor(g) {
    assert.ok(!g.go(24, '', 300), 'without rain it is shut')
    g.w.set(g.land, 'open', true)
    g.run('', 300)
    assert.ok(g.go(25))
  },
  lever(g) {
    throws(8.5, 'open')(g)
    g.go(28.5)
    g.use()
    assert.ok(!g.on('open'))
  },
  button(g) {
    throws(8.5, 'open')(g)
    assert.ok(g.run('', 480, () => !g.on('open')))
  },
  cord: throws(8.5, 'open'),
  plate(g) {
    g.go(5.5)
    g.use()
    g.go(12.5)
    g.down()
    g.go(18)
    assert.ok(g.on('open'))
  },
  valve(g) {
    g.go(8.5)
    assert.ok(g.run('use', 400, () => g.on('open')))
  },
  dial(g) {
    g.go(8.5)
    for (let n = 0; n < 6 && !g.on('open'); n++) g.use()
    assert.equal(g.w.on(g.land, 'shows'), 'fish')
    assert.ok(g.on('open'))
  },
  order(g) {
    g.go(10.5)
    g.use()
    g.go(6.5)
    g.use()
    assert.ok(g.on('open'))
  },
  all(g) {
    throws(6.5, 'open')(g)
    g.go(10.5)
    g.use()
    assert.ok(!g.on('open'))
  },
  wire: throws(8.5, 'open'),
  lift(g) {
    g.go(12.5)
    assert.ok(over(g, 10.2))
  },
  pan(g) {
    const pan = g.thing('scale')
    g.run('', 300)
    assert.ok(pan.y < pan.y0 - 90, 'empty it is up')
  },
  walker(g) {
    g.go(6.5)
    g.go(8.5, '+jump')
    assert.ok(
      g.run('', 200, () => g.h.ground === g.thing('slab')),
      'on it',
    )
    assert.ok(g.run('', 600, () => g.at()[0] > 19))
  },
  swing(g) {
    g.go(11)
    g.run('right+jump', 60, () => g.h.hold)
    assert.ok(g.h.hold)
    const rope = g.h
    for (let n = 0; n < 500; n++) g.run(rope.vx < 0 ? 'left' : 'right', 1)
    assert.ok(g.h.hold)
  },
  bob(g) {
    const boat = g.thing('boat')
    g.go(12)
    g.run('right+jump', 90, () => g.at()[0] > 15.4)
    g.run('', 130)
    assert.ok(g.h.ground === boat, 'on it: ' + g.at())
    let far = 0
    let way = 1
    for (let n = 0; n < 1800; n++) {
      const before = boat.angle
      g.run(way > 0 ? 'right' : 'left', 1)
      way = boat.angle - before || way
      far = Math.max(far, Math.abs(boat.angle))
    }
    assert.ok(g.h.ground === boat && far > 0.4, 'driven: ' + far)
  },
  pendulum(g) {
    g.go(16)
    for (let n = 0; n < 12 && g.h.ground !== g.land.things[0]; n++) g.run('jump', 100)
    assert.ok(g.at()[1] < 13, 'on the deck ' + g.at())
  },
  wheel(g) {
    g.go(16.5)
    const seat = () => g.h.ground?.kind?.box && g.h.ground
    assert.ok(
      g.run('', 600, () =>
        g.land.things.some((it) => it.x > g.h.x && it.x < g.h.x + 30 && it.y > g.h.y - 60),
      ),
    )
    g.run('jump', 90, seat)
    assert.ok(over(g, 8, '', 1500), 'carried up')
  },
  seesaw(g) {
    g.go(4.5)
    g.run('right+jump', 40)
    g.go(15.3, '+jump')
    g.run('', 200)
    assert.ok(g.h.ground?.kind.box && g.at()[1] > 15.5, 'the right end is down')
  },
  spring(g) {
    g.go(8.5)
    g.run('right+jump', 25)
    assert.ok(over(g, 9, 'jump'), 'thrown')
  },
  crumble(g) {
    g.go(14.5)
    g.run('', 20)
    g.run('jump', 40)
    assert.ok(
      g.run('', 60, () => g.h.ground && g.at()[1] < 13.1),
      'on the boards',
    )
    assert.ok(
      g.run('', 200, () => g.h.ground && g.at()[1] > 15.9),
      'and through them',
    )
  },
  icicles(g) {
    assert.ok(g.go(25) && g.thing('ice').broken, 'run through')
  },
  belt(g) {
    g.go(10.5)
    assert.ok(
      g.run('', 600, () => g.at()[0] > 18),
      'carried',
    )
  },
  draft(g) {
    g.go(12.5)
    g.run('jump', 20)
    g.run('', 20)
    assert.ok(over(g, 9.5, 'jump'))
  },
  gust(g) {
    g.go(8)
    g.run('jump', 40)
    g.run('', 6)
    g.run('jump', 120)
    assert.ok(g.at()[0] > 11, 'blown along ' + g.at())
  },
  thermal(g) {
    g.go(12.5)
    g.run('', 20)
    g.run('jump', 30)
    assert.ok(over(g, 9, 'jump'), 'up ' + g.at())
  },
  washing: (g) => g.run('', 400),
  socket(g) {
    g.go(8.5)
    g.use()
    g.go(14.5)
    g.use()
    assert.ok(g.run('', 300, () => g.on('open')))
  },
  ring(g) {
    g.go(16.5)
    g.use()
    assert.ok(g.run('', 90, () => g.h.hold))
  },
  exchange(g) {
    g.go(13.7)
    g.use()
    g.go(15.3)
    g.use()
    assert.ok(g.run('', 200, () => g.on('open')))
  },
  fed: throws(8.5, 'open'),
  piece(g) {
    const slab = g.thing('slab')
    g.go(10)
    const from = slab.x
    g.run('', 100)
    assert.ok(Math.abs(slab.x - from) > 4)
  },
}
const geared = {
  draft: ['umbrella'],
  gust: ['umbrella'],
  thermal: ['umbrella'],
  socket: ['cable'],
  ring: ['cable'],
  exchange: ['cable'],
}

for (const name of Object.keys(examples))
  test('Example: ' + name, () => {
    const game = play(example(name), 3, 16, { gear: geared[name] })
    tried[name](game)
  })

// ---- The chapter

const root = new URL('../../', import.meta.url)
const text = readFileSync(new URL('docs/parts/moving.md', root), 'utf8')

test('What the chapter shows is what is played here', () => {
  const bare = (code) =>
    code
      .replace(/^ *\/\/.*$/gm, '')
      .replace(/\s+/g, '')
      .replace(/,(?=[\])}])/g, '')
  const bench = bare(readFileSync(new URL('./benches/guide-moving.js', import.meta.url), 'utf8'))
  const blocks = [...text.matchAll(/```js\n([^]*?)```/g)].map((found) => found[1])
  assert.ok(blocks.length > Object.keys(recipes).length + Object.keys(examples).length)
  for (const block of blocks)
    assert.ok(bench.includes(bare(block).replace(/^const(things|room)=/, '')), block)
})

test('Every part of the chapter is where it says', async () => {
  for (const [, name, path] of text.matchAll(/^### `(\w+)`\n\n`(parts\/[\w/-]+\.js)`/gm)) {
    const module = await import(new URL('src/lands/kit/' + path, root))
    assert.equal(typeof module[name === 'bob' ? 'swing' : name], 'function', name)
  }
})

test('No link inside the chapter leads nowhere', () => {
  const plain = (title) =>
    title
      .toLowerCase()
      .replace(/[^\w -]/g, '')
      .replaceAll(' ', '-')
  const titles = new Set([...text.matchAll(/^#+ (.*)$/gm)].map((found) => plain(found[1])))
  for (const [, link] of text.matchAll(/\]\(#([^)]+)\)/g)) assert.ok(titles.has(link), link)
})
