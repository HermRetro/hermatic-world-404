import assert from 'node:assert/strict'
import test from 'node:test'
import burrows from '../../src/lands/burrows/index.js'
import { stone } from '../../src/lands/kit/parts/loads/stone.js'
import { loaf } from '../../src/lands/kit/parts/loads/loaf.js'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'
import { sneezeAll } from '../../src/lands/burrows/parts/root.js'
import { seed } from '../../src/lands/burrows/parts/seed.js'
import { respawn } from '../../src/game/index.js'
import { open } from '../helpers/land.mjs'

const x = (col) => burrows.at[0] + 16 * col + 8
const y = (floor) => burrows.at[1] + 16 * floor
const at = (col, floor, more = {}) => open('burrows', { x: x(col), y: y(floor) - 2, ...more })
const col = (h) => (h.x - burrows.at[0]) / 16
const row = (h) => (h.y - burrows.at[1]) / 16
/** Something to carry, set down in a square over a floor. */
const put = ({ w, land }, spec, c, floor) => w.add(land, { ...spec, x: x(c), y: y(floor) })
const near = (it, c, r, far = 3) => Math.abs(col(it) - c) < far && Math.abs(row(it) - r) < 1.1

test('What lies at a small mouth comes out at its other end, both ways', () => {
  // Its name, where something is put, where it lies in the end, and where she stands and looks on.
  const ways = [
    ['toast-root', [124, 10], [142, 15], [139, 15]],
    ['short-root', [72, 10], [43, 15], [49, 15]],
    ['short-root', [45, 15], [71, 10], [75, 10]],
    ['pale-root', [77, 10], [37, 15], [31, 15]],
    ['pale-root', [36, 15], [76, 10], [73, 10]],
    ['boot-root', [37, 30], [43, 38], [47, 38]],
    ['cellar-root', [133, 56], [112, 56], [109, 56]],
    ['cellar-root', [113, 56], [134, 56], [137, 56]],
    // Over there a tub hangs under it.
    ['slow-root', [121, 72], [125, 71], [129, 72]],
  ]
  for (const [name, from, to, stands] of ways) {
    const game = at(...stands)
    game.run('', 5)
    const root = game.thing(name)
    const one = put(game, stone(), ...from)
    game.run('', 30)
    assert.ok(one.gone && root.inside.load === one, name + ' takes it')
    const back = game.run('', 900, () => !one.gone)
    assert.ok(back, name + ' gives it back')
    game.run('', 120)
    assert.ok(near(one, ...to), name + ': ' + col(one) + ',' + row(one))
  }
})

test('One at a time, and a crate with a mouth full waits its turn', () => {
  const game = at(135, 56)
  const first = put(game, loaf(), 133, 56)
  game.run('', 20)
  const second = put(game, crate(), 133, 56)
  game.run('', 20)
  assert.ok(first.gone && !second.gone)
  game.run('', 200)
  assert.ok(second.gone)
  game.run('', 300)
  assert.ok(!first.gone && !second.gone)
})

test('A sneeze throws out what is in a root', () => {
  const game = at(133, 56)
  const one = put(game, loaf(), 133, 56)
  game.run('', 20)
  assert.ok(one.gone)
  sneezeAll(game.land, game.w)
  assert.ok(!one.gone)
})

const bedOf = ({ land }, n) => land.things.find((it) => it.n === n && 'vineX' in it)
/** Puts one of the drawers' seeds down in a square. */
const sow = (game, sort, c, floor) => put(game, seed({ sort }), c, floor)

test('A bean has fourteen squares: the bed under the chute reaches the daylight', () => {
  const game = at(28, 30)
  const one = sow(game, 'bean', 31, 30)
  game.run('', 30)
  const bed = bedOf(game, 1)
  assert.ok(one.gone && game.land.kept.beds[1] === 'b')
  // Dry it does nothing, for as long as one likes.
  game.run('', 600)
  assert.ok(game.land.kept.beds[1] === 'b' && !bed.len)
  bed.kind.fill(bed, game.w)
  game.run('', 200)
  assert.ok(game.land.kept.beds[1] === 'B' && bed.len === 14, 'grown ' + bed.len)
  // Up it, hand over hand, and off at the top.
  game.run('right', 400, () => col(game.h) > 30.9)
  game.run('', 20)
  game.h.x = bed.vineX
  game.run('up', 700, () => row(game.h) < 16.2)
  game.run('up', 60)
  game.run('right+jump', 60)
  game.run('right', 40)
  assert.ok(row(game.h) <= 15.1 && col(game.h) > 31.9, col(game.h) + ',' + row(game.h))
})

test('Pulled out, a plant is a seed again, and the next one grows as well', () => {
  const game = at(12.4, 14)
  sow(game, 'cap', 14, 14)
  // The drip over this bed does the rest.
  game.run('', 400)
  assert.ok(game.land.kept.beds[0] === 'C')
  game.run('jump', 12)
  game.run('right+jump', 60, () => col(game.h) > 13.6)
  const top = Math.min(...Array.from({ length: 120 }, () => (game.run('', 1), row(game.h))))
  assert.ok(top < 9.5, 'thrown to ' + top)
  game.run('', 200)
  const bed = bedOf(game, 0)
  Object.assign(game.h, { x: bed.x - 70, vx: 0, vy: 0 })
  game.run('', 200)
  game.run('right', 60, () => game.h.x > bed.x - 24)
  game.run('use', 2)
  game.run('', 30)
  assert.ok(game.w.carried?.sort === 'cap', 'in her hands')
  assert.ok(game.land.kept.beds[0] === '')
})

/** Into the hands of whoever stands there. */
const give = (game, spec) => {
  const one = put(game, spec, col(game.h), row(game.h))
  game.w.gear.tools.carry.lift(one)
  return one
}

test('From the Seed Store: a bean and then a boot full of water, both ahead of her', () => {
  const game = at(20, 30)
  const boot = game.thing('boot')
  const bed = bedOf(game, 2)
  // The boot hangs on its peg. Off it, into the tub, and off to the right while it leaks.
  game.run('right', 100, () => col(game.h) > 22)
  game.run('use', 2)
  game.run('', 20)
  assert.ok(game.w.carried === boot, 'lifted')
  game.run('left', 100, () => col(game.h) < 21)
  game.run('', 10)
  game.run('use', 2)
  assert.ok(boot.water > 0.9, 'filled')
  game.run('right', 400, () => col(game.h) > 36.6)
  assert.ok(boot.water > 0.3 && boot.trail.length > 1, 'on its way ' + boot.water)
  // Without a bean in the bed the water is wasted, and nothing is lost by it.
  game.run('use', 2)
  game.run('', 300)
  assert.ok(near(boot, 43.5, 38, 2), 'boot at ' + col(boot) + ',' + row(boot))
  assert.ok(game.land.kept.beds[2] === '')
  // Now in the right order.
  const one = give(game, seed({ sort: 'bean' }))
  game.run('use', 2)
  game.run('', 300)
  assert.ok(one.gone && game.land.kept.beds[2] === 'b', 'bean at ' + col(one) + ',' + row(one))
  boot.land = game.land
  give(game, { ...boot, kind: boot.kind, id: undefined }).water = 0.6
  game.run('use', 2)
  game.run('', 200)
  assert.ok(game.land.kept.beds[2] === 'B')
  game.run('', 1500)
  assert.ok(bed.len === 5 && bed.tail === 9, bed.len + ' and ' + bed.tail)
})

test('What is left of the bean hangs into the Hall, and she climbs from the ledge to the Rafters', () => {
  // As it is after loading: grown long ago.
  const game = at(113, 28, { kept: { beds: ['', '', 'B', ''] } })
  game.run('', 30)
  const tail = game.w.ropes.find((it) => it.bed)
  assert.ok(tail && Math.abs(col(tail) - 111.5) < 0.6, 'hangs at ' + (tail && col(tail)))
  game.run('left', 60, () => game.h.x < tail.x + 12)
  game.run('', 30)
  game.run('jump', 1)
  game.run('jump+up', 60)
  assert.ok(game.h.hold?.kind === 'rope', 'holds on, ' + (game.h.x - tail.x) + ' beside it')
  game.run('up', 500, () => row(game.h) < 16.4)
  game.run('right+jump', 50)
  game.run('right', 60)
  assert.ok(row(game.h) <= 15.05 && col(game.h) > 112, col(game.h) + ',' + row(game.h))
})

test('The belt turned round fills the other tub, and she goes up with the foreman and his lunch', () => {
  const game = at(138, 36)
  const tub = game.thing('lunch')
  const foreman = game.thing('foreman')
  // As it runs in the beginning nothing ever comes of it.
  game.run('', 1500)
  assert.ok(!game.w.on(game.land, 'earth') && tub.s === 0)
  game.run('right', 60, () => col(game.h) > 140.8)
  game.run('use', 2)
  game.run('left', 200, () => col(game.h) < 136.6)
  game.run('use', 2)
  game.run('', 60)
  assert.ok(game.h.ground === tub, 'beside him')
  assert.ok(game.run('', 1500, () => game.w.on(game.land, 'earth')))
  assert.ok(
    game.run('', 900, () => tub.s > tub.line.length - 1 && !game.h.ride),
    'up',
  )
  assert.ok(Math.abs(row(foreman) - 27.7) < 0.6, 'and he as well ' + row(foreman))
  // Over the other shaft onto the belt, which goes her way by now: whoever does nothing stays up there.
  assert.ok(row(game.h) < 27.1 && col(game.h) > 139, col(game.h) + ',' + row(game.h))
  game.run('', 700)
  assert.ok(row(game.h) < 28.1 && col(game.h) > 144, col(game.h) + ',' + row(game.h))
  // The rope hangs over the belt.
  game.run('left+jump', 40)
  game.run('left', 400, () => col(game.h) < 147)
  game.run('jump+up', 40)
  game.run('up', 900, () => row(game.h) < 18.5)
  // The bar of the hatch is within reach from the rope, and the fire is above it.
  assert.ok(game.h.hold && row(game.h) < 19, col(game.h) + ',' + row(game.h))
})

test('Left standing, the tub goes up without her and comes down when she pulls', () => {
  const game = at(138, 36)
  const tub = game.thing('lunch')
  game.run('right', 60, () => col(game.h) > 140.8)
  game.run('use', 2)
  game.run('left', 20)
  assert.ok(game.run('', 2500, () => tub.s > tub.line.length - 1))
  game.run('left', 200, () => col(game.h) < 136.6)
  game.run('use', 2)
  assert.ok(
    game.run('', 600, () => tub.s < 1),
    'down again',
  )
  game.run('', 30)
  game.run('use', 2)
  assert.ok(
    game.run('', 900, () => tub.s > tub.line.length - 1 && !game.h.ride),
    'and up with her',
  )
  // Whoever ends up in the tub up there only has to step over its edge.
  Object.assign(game.h, { x: tub.x, y: tub.y - 6, vx: 0, vy: 0 })
  game.run('', 20)
  game.run('left', 60)
  game.run('', 120)
  assert.ok(row(game.h) > 35.9 && col(game.h) < 135, col(game.h) + ',' + row(game.h))
})

/** As after loading: everything begins anew with what has been kept. */
const again = ({ w, land }) => w.restore([...w.found], { burrows: structuredClone(land.kept) })

const stoutOut = (game) => {
  const who = game.thing('stout')
  assert.ok(game.w.on(game.land, 'stout'), 'free')
  assert.ok(col(who) > 41, 'thrown to ' + col(who))
  // He goes to live in the daylight, and she can walk after him.
  assert.ok(
    game.run('', 4000, () => col(who) < 34.5),
    'he is at ' + col(who),
  )
  for (const one of game.land.things) if (one.what === 'stone' && row(one) > 14) one.gone = true
  game.run('left', 200, () => col(game.h) < 41)
  game.run('left+down', 900, () => col(game.h) < 33)
  assert.ok(col(game.h) < 34, 'she is at ' + col(game.h))
}

test('Pushed he stays where he is, fed he gets no thinner, and a stone out of the light sets him free', () => {
  const game = at(48, 15)
  const he = game.land.things.find((it) => it.who === 'stout')
  game.run('left', 400)
  assert.ok(col(game.h) > 39.5 && !game.w.on(game.land, 'stout'), 'pushed to ' + col(game.h))
  game.run('right', 120)
  // Through the mouth that leads down to the street comes nothing that would move him.
  const bread = put(game, loaf(), 72, 10)
  assert.ok(
    game.run('', 1500, () => he.fat === 1),
    'eats it',
  )
  const first = put(game, stone(), 72, 10)
  game.run('', 700)
  assert.ok(!first.gone && !game.w.on(game.land, 'stout'))
  assert.ok(!game.land.things.includes(bread) || !bread.gone)
  // Light things out of the other one do not either.
  const lamp = put(game, seed({ sort: 'bean' }), 77, 10)
  game.run('', 900)
  assert.ok(lamp && !game.w.on(game.land, 'stout'))
  put(game, stone(), 77, 10)
  assert.ok(
    game.run('', 900, () => game.w.on(game.land, 'stout')),
    'pops',
  )
  game.run('', 120)
  stoutOut(game)
})

test('Whoever comes from the light finds the soles of his feet', () => {
  const game = at(35, 15)
  game.run('right', 100)
  game.run('use', 2)
  const who = game.thing('stout')
  assert.ok(game.run('', 400, () => game.w.on(game.land, 'stout') && col(who) > 42))
  game.run('', 60)
  game.run('right+down', 900, () => col(game.h) > 42)
  assert.ok(col(game.h) > 42, 'through')
  // Set out anew he is where he lives now, and the way is open.
  again(game)
  game.run('', 60)
  assert.ok(col(who) < 36 && !game.w.boxes.some((it) => it.thing.who === 'stout'))
})

test('The mouse runs from feet, comes to whoever sits, and shows the way to the first loose square', () => {
  const game = at(143, 15)
  const it = game.thing('guide')
  game.run('', 60)
  game.run('right', 60)
  game.run('', 60)
  assert.ok(it.fear > 0 || Math.abs(it.x - it.homeX) > 20, 'it has bolted')
  // Sitting beside the root, she only has to wait.
  game.run('left', 200, () => col(game.h) < 146.6)
  assert.ok(
    game.run('down', 2400, () => it.leads),
    'it comes',
  )
  game.run('', 20)
  game.run('right', 60)
  game.run('right+down', 1500, () => col(game.h) > 154)
  assert.ok(col(it) > 153, 'mouse at ' + col(it) + ', she at ' + col(game.h))
  assert.ok(
    game.run('down', 900, () => game.w.on(game.land, 'square:burrows-1')),
    'hers',
  )
  // Back with it, past the fire: the post stands up straight.
  game.run('', 20)
  game.run('left+down', 1500, () => col(game.h) < 149)
  game.run('left', 1200, () => col(game.h) < 137)
  assert.ok(
    game.run('', 900, () => game.w.on(game.land, 'home:burrows-1')),
    'home',
  )
  game.run('', 400)
  assert.ok(game.land.things.find((one) => one.says)?.sign, 'upright')
})

test('A loaf goes in and toast comes out', () => {
  const game = at(123, 10)
  const one = game.thing('loaf')
  game.run('', 60)
  game.run('use', 2)
  game.run('', 20)
  assert.ok(game.w.carried === one)
  game.run('right', 20)
  game.run('use', 2)
  assert.ok(one.gone, 'in')
  game.run('', 600)
  assert.ok(!one.gone && one.what === 'toast' && near(one, 142, 15), col(one) + ',' + row(one))
})

test('Anything is odd enough: the bar goes up for a lump of earth, and she may have it back', () => {
  const game = at(39.5, 44)
  const bar = () => game.w.on(game.land, 'bar')
  // With empty hands she gets nowhere.
  game.run('left', 200)
  assert.ok(col(game.h) > 35.5 && !bar(), 'before the bar: ' + col(game.h))
  game.run('right', 60, () => col(game.h) > 38.8)
  game.run('use', 2)
  game.run('', 20)
  const one = game.w.carried
  assert.ok(one?.what === 'clod', 'lifted')
  game.run('left', 60, () => col(game.h) < 37.6)
  game.run('use', 2)
  assert.ok(bar() && !game.w.carried)
  game.run('', 300)
  const loan = game.thing('loan')
  assert.ok(loan.has === one)
  // In, down to the first floor, and there it stands under glass.
  game.run('left', 500, () => col(game.h) < 31.4)
  game.run('left+jump', 40, () => col(game.h) < 28.8)
  game.run('', 60)
  assert.ok(row(game.h) < 48.1, col(game.h) + ',' + row(game.h))
  game.run('use', 2)
  game.run('', 30)
  assert.ok(game.w.carried === one && !loan.has && bar())
  again(game)
  assert.ok(bar())
})

test('Whatever is only set down before the booth will do as well', () => {
  for (const spec of [stone(), seed({ sort: 'cap' }), crate(), loaf()]) {
    const game = at(39.5, 44)
    put(game, spec, 36.6, 44)
    assert.ok(
      game.run('', 200, () => game.w.on(game.land, 'bar')),
      spec.what,
    )
    game.run('', 300)
    assert.ok(game.thing('loan').has?.what === spec.what)
  }
})

test('Whoever goes back to her fire from under the glass leaves no curtain over the cushion', () => {
  const { game, bell } = caught()
  assert.ok(game.run('', 6000, () => bell.veil === 1))
  respawn(game.g)
  game.run('', 5)
  assert.equal(bell.phase, null)
  assert.equal(bell.veil, 0)
})

/** She takes the handheld from its cushion, and the glass comes down over her. */
function caught() {
  const game = at(12, 54)
  const bell = game.thing('bell')
  game.run('', 30)
  // Under the boards and up one square.
  game.run('left', 60, () => col(game.h) < 10.6)
  game.run('left+jump', 60, () => col(game.h) < 9.4)
  game.run('', 60)
  assert.ok(row(game.h) < 53.1, 'on the dais ' + row(game.h))
  game.run(col(game.h) > 8.5 ? 'left' : 'right', 60, () => Math.abs(col(game.h) - 8.5) < 0.5)
  game.run('', 10)
  game.run('use', 2)
  assert.ok(game.w.gear.has('handheld'))
  assert.ok(
    game.run('', 600, () => bell.phase),
    'the glass comes down',
  )
  return { game, bell }
}

test('She takes the handheld, is taken for a piece of the museum, and walks out through a wall', () => {
  const { game, bell } = caught()
  assert.ok(
    game.run('', 9000, () => !game.h.ride),
    'and up again, phase ' + bell.phase,
  )
  assert.ok(game.run('', 900, () => !bell.phase))
  game.run('', 60)
  assert.ok(near(game.h, 6, 66, 1), col(game.h) + ',' + row(game.h))
  assert.ok(!game.h.ride && game.w.on(game.land, 'caught'))
  // No way out that one could see today.
  game.run('right', 400)
  assert.ok(col(game.h) < 15.2, 'shut in: ' + col(game.h))
  game.run('', 20)
  game.run('use', 40)
  assert.ok(game.h.old, 'the old stair')
  game.run('use+right', 2400, () => col(game.h) > 27)
  game.run('', 60)
  assert.ok(col(game.h) > 26 && row(game.h) > 73 && !game.h.old, col(game.h) + ',' + row(game.h))
})

test('With something in its place the glass stays up', () => {
  const game = at(12, 54)
  const bell = game.thing('bell')
  const one = give(game, loaf())
  game.run('left', 60, () => col(game.h) < 10.6)
  game.run('left+jump', 60, () => col(game.h) < 9.4)
  game.run('', 60)
  game.run('use', 2)
  assert.ok(game.w.gear.has('handheld') && bell.bed.has === one, 'changed')
  game.run('', 900)
  assert.ok(!bell.phase && !game.h.ride && !game.w.on(game.land, 'caught'))
  game.run('right', 200)
  assert.ok(col(game.h) > 12, 'free to go')
  again(game)
  assert.ok(game.land.kept.swap === 'loaf' && !bell.phase)
})

test('Left in the middle of it, she has the handheld and stands where she was saved', () => {
  const game = at(9, 53)
  const bell = game.thing('bell')
  game.run('use', 2)
  assert.ok(game.run('', 1000, () => bell.phase === 'come'))
  again(game)
  game.h.ride = null
  game.run('', 200)
  assert.ok(!bell.phase && game.w.gear.has('handheld') && !game.h.ride)
  game.run('right', 120)
  assert.ok(col(game.h) > 11)
})

test('The whole way to him by keys: in at the red mouth, round over the top storey, and the stone goes ahead', () => {
  const game = at(74, 15)
  const place = (what) => what + ' ' + col(game.h) + ',' + row(game.h)
  game.run('', 10)
  game.run('use', 2)
  assert.ok(game.run('', 1500, () => !game.h.ride) && near(game.h, 46, 10), place('out at'))
  game.run('right', 700, () => col(game.h) > 58.5)
  game.run('right+down', 700, () => col(game.h) > 65.4)
  game.run('', 10)
  // Onto the step, and from there through the hole in the floor above.
  game.run('right+jump', 60, () => col(game.h) > 69.2)
  game.run('', 60)
  assert.ok(row(game.h) < 8.1, place('on the step'))
  game.run('right+jump', 80, () => col(game.h) > 71.6)
  game.run('', 60)
  assert.ok(row(game.h) < 5.1, place('on the top storey'))
  const one = game.thing('row-stone')
  game.run('right', 60, () => col(game.h) > col(one) - 0.6)
  game.run('use', 2)
  game.run('', 20)
  assert.ok(game.w.carried === one, place('without it'))
  // Down again, and in at the farther of the two mouths.
  game.run('left', 200, () => col(game.h) < 70.3)
  game.run('', 60)
  game.run('right', 200, () => col(game.h) > 76.9)
  assert.ok(row(game.h) > 9.9, place('middle storey'))
  game.run('use', 2)
  assert.ok(
    game.run('', 900, () => game.w.on(game.land, 'stout')),
    'stone at ' + col(one),
  )
})
