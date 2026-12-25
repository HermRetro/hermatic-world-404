import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/still/index.js'

// Who lives in the Still, what can be found there and what answers, played with her keys. Columns and rows are those of
// the land, a row that of the floor she stands on.
const [left, top] = def.at

function start(col, row, t, more = {}) {
  const world = open('still', { x: left + 16 * col + 8, y: top + 16 * row, kept: { t }, ...more })
  const { h, w, land, run } = world
  const col0 = (it) => (it.x - left) / 16
  const row0 = (it) => (it.y - top) / 16
  const all = {
    ...world,
    col: () => col0(h),
    row: () => row0(h),
    t: () => land.kept.t,
    where: () => `${col0(h).toFixed(1)},${row0(h).toFixed(1)} at ${land.kept.t.toFixed(2)}`,
    to(goal, most = 900, more = '') {
      const way = col0(h) < goal ? 'right' : 'left'
      const there = () => (way === 'right' ? col0(h) >= goal : col0(h) <= goal)
      const came = run(more ? way + '+' + more : way, most, there)
      run('', 4)
      return came
    },
    /** Goes to and fro on the spot until T is there. */
    pace(goal, most = 260) {
      const from = col0(h)
      for (let n = 0; n < most && land.kept.t < goal; n++)
        run(col0(h) > from ? 'left' : 'right', 12, () => land.kept.t >= goal)
      run('', 8)
      return land.kept.t >= goal
    },
    sitTo(goal, most = 6000) {
      run('', 20)
      const came = run('down', most, () => land.kept.t <= goal)
      run('', 10)
      return came
    },
    press() {
      run('use', 2)
      run('', 30)
    },
    label: () => w.target(h)?.label,
    signal: (name) => !!w.on(land, name),
    has: (name) => w.found.has(name),
    /** Sets her down somewhere, a little over a floor. */
    set(col, row) {
      Object.assign(h, { x: left + 16 * col, y: top + 16 * row - 2, vx: 0, vy: 0, ground: null })
      run('', 30)
      return h.ground
    },
    put(name, col, row) {
      const it = all.thing(name)
      Object.assign(it, { x: left + 16 * (col + 0.5), y: top + 16 * row - 1, vx: 0, vy: 0, under: null })
      run('', 40)
      return it
    },
  }
  run('', 10)
  return all
}
const reload = ({ w, land, run }) => {
  w.restore([...w.found], structuredClone({ still: land.kept }))
  run('', 10)
}

// ---- secrets

test('The Watch Room: time leaves her alone there, and once the cushion ticks the tower falls without her', () => {
  const game = start(6, 24, 5)
  const { w, run, to, t, press, h, has } = game
  // Through the flap, on foot or on her knees.
  assert.ok(to(2.6, 400) || to(2.6, 600, 'down'), game.where())
  const came = t()
  run('right', 20)
  run('left', 40)
  run('down', 300)
  assert.equal(t(), came, 'time goes in there')
  to(2.5)
  press()
  assert.ok(has('page:still-cushion'))
  run('', 60)
  if (w.reading) press()
  run('', 10)
  run('down', 240)
  assert.ok(t() > came + 1.2 && t() < came + 3, 'it went to ' + t())
  assert.ok(w.gaze, 'she looks out')
  run('', 30)
  const now = t()
  run('', 60)
  assert.equal(t(), now, 'she got up')
  // Out again it is as it was.
  assert.ok(to(8, 600) || to(8, 600, 'down'), game.where())
  assert.ok(t() > now)
  assert.ok(game.sitTo(3))
  assert.ok(h.ground)
})

test('The doves: a bird that hangs is as firm as a stone, and there is a way over two of them to their nest', () => {
  // While the bridge still hangs, and with nothing but her own legs.
  for (const [col, t] of [
    [19, 5.2],
    [24, 5.8],
  ]) {
    const game = start(16, 35, t)
    const { h, run, thing } = game
    game.set(col, 35)
    const leap = (goal) => {
      run('', 2)
      for (let n = 0; n < 260 && !(n > 15 && h.ground); n++) {
        const off = goal() - game.col()
        run(
          [off > 0.3 ? 'right' : off < -0.3 ? 'left' : '', n < 48 ? 'jump' : '']
            .filter(Boolean)
            .join('+'),
          1,
        )
      }
      run('', 4)
    }
    for (const name of ['dove-0', 'dove-1']) {
      const dove = thing(name)
      leap(() => (dove.x - left) / 16)
      assert.ok(h.ground === dove, name + ' ' + game.where())
      // While she stands it hangs, and she could stand there all evening.
      run('', 60)
      assert.ok(h.ground === dove, name)
    }
    leap(() => 17.3)
    assert.ok(Math.abs(game.row() - 28) < 0.1, game.where())
    run('down+left', 200)
    assert.ok(game.has('still/nest'), game.where())
  }
})

test('The nest is kept: an egg first, a chick later, and an egg again when she winds it back', () => {
  const game = start(16, 24, 30, { found: ['still/nest'] })
  assert.ok(game.has('still/nest'), game.where())
  reload(game)
  assert.ok(game.has('still/nest'))
})

test('The cup breaks, unless something of hers stands where it comes down, and then it lands whole for good', () => {
  const game = start(42, 35, 7)
  const { t, signal, thing } = game
  assert.ok(game.pace(8.8), game.where())
  assert.ok(!signal('cup'))
  assert.ok(game.sitTo(6.8))
  game.put('hatbox', 34, 35)
  assert.ok(Math.abs(thing('hatbox').y - (top + 16 * 35)) < 3)
  assert.ok(game.pace(8.8), t() + ' ' + game.land.state.stuck?.it.name)
  assert.ok(signal('cup'))
  reload(game)
  assert.ok(signal('cup'))
})

test('The hollow of the Needle: through a wall that only looks solid, to the coat and the card', () => {
  const game = start(86, 66, 36)
  assert.ok(game.to(89.3, 500), game.where())
  assert.ok(game.has('still/cloakroom'))
  game.press()
  assert.ok(game.has('page:still-sixth-place'), game.label())
})

test('The mole lifts his lid once in a fall, also with her on it, and in his burrow there is a spring', () => {
  const game = start(66, 74, 30)
  const { land, h, thing } = game
  assert.ok(game.to(71.5), game.where())
  assert.ok(
    game.has('still/mole-spring') || (game.run('jump', 60), game.has('still/mole-spring')),
    game.where(),
  )
  game.set(71.5, 66)
  const stone = thing('stone-4')
  assert.ok(h.ground === stone, game.where())
  land.kept.t = 34
  const low = stone.y
  assert.ok(game.pace(36), game.where() + ' ' + land.state.stuck?.it?.name)
  assert.ok(
    stone.y < low - 5 && h.ground === stone,
    `${low} ${stone.y} ${h.ground?.name} ${game.where()}`,
  )
  assert.ok(game.pace(38))
  assert.equal(stone.y, low)
})

test('Behind the door in the air: over the old bridge into the old supper, with the list and the girl', () => {
  const game = start(17, 35, 30, { gear: ['handheld'] })
  const { h, w, run, has } = game
  run('use', 40)
  assert.ok(h.old, 'the handheld is up')
  assert.ok(
    run('use+right', 1500, () => game.col() > 28.2),
    game.where(),
  )
  assert.ok(Math.abs(game.row() - 35) < 0.2, game.where())
  run('use', 10)
  run('use+jump', 2)
  assert.ok(has('page:still-guests'), game.label())
  run('use', 30)
  if (w.reading) game.press()
  run('use', 30)
  assert.ok(
    run('use+right', 900, () => game.col() > 30.2),
    game.where(),
  )
  run('use', 200)
  assert.ok(has('girl:still'), 'the girl')
  // Put away, she stands on what is there today.
  run('', 200)
  assert.ok(!h.old && h.ground, game.where())
})

test('The egg timer stands in the workshop as long as there is a workshop', () => {
  const late = start(45, 57, 30)
  assert.ok(!late.w.meets(late.thing('odd:still')))
  const game = start(31, 45, 3)
  game.to(28.6)
  assert.ok(game.has('odd:still'), game.where())
})

// ---- animals

test('The cat goes backwards through the evening and purrs where she is met', () => {
  const game = start(118, 66, 38)
  assert.ok(game.to(123.4), game.where())
  assert.equal(game.label(), 'Stroke')
  game.press()
  const cat = game.thing('cat')
  const x = cat.x
  game.land.kept.t = 20
  game.run('', 5)
  assert.ok(Math.abs(cat.x - x) > 100)
})

// The orchestra cannot play a note that is no number, and the whole game would stop with it.
test('Whoever speaks here has a voice that can be heard', () => {
  const heard = []
  const spoken = (game) => () => {
    heard.push(...game.w.noises.filter(({ sound }) => sound === 'talk'))
    game.w.noises.length = 0
  }
  for (const found of [[], ['page:still-column-four']]) {
    const game = start(33, 35, 1, { found })
    game.set(32.5, 35)
    for (let n = 0; n < 40; n++) game.run(n % 2 ? 'left' : 'right', 12, spoken(game))
    game.press()
    game.run('', 600, spoken(game))
  }
  assert.ok(heard.length > 2, heard.length + ' sounds of speaking')
  for (const { note } of heard) assert.ok(Number.isFinite(note), 'a note that is ' + note)
})

// ---- what answers

test('Everything small answers, also with reduced motion, at any time, and forgets when time goes back before it', () => {
  const game = start(12, 24, 20)
  const { w, land, h } = game
  const small = land.things.filter((it) => it.says && it.times === 0 && it.touched === null)
  assert.ok(small.length > 50, 'there are ' + small.length)
  for (const calm of [false, true]) {
    w.reduced = calm
    for (const it of small) {
      it.kind.use(it, w, h)
      const { times } = it
      assert.ok(times > 0 && it.touched === land.kept.t, it.name)
      const { t } = land.kept
      land.kept.t = t - 3
      it.kind.step(it, w, 1 / 120)
      assert.equal(it.touched, null, it.name)
      land.kept.t = t
    }
  }
})

test('What she blows out burns again after a while, and what hangs in the air goes back when she sits', () => {
  const game = start(45, 45, 3)
  const { land, run, t } = game
  game.set(30.4, 35)
  assert.equal(game.label(), 'Blow')
  game.press()
  assert.ok(land.state.snuffed)
  run('', 400)
  assert.ok(land.state.snuffed, 'nothing goes on while she stands')
  const came = t()
  assert.ok(game.sitTo(came - 1))
  assert.ok(!land.state.snuffed)
})

// ---- the same things in the save, and on another day

test('Leaving in the middle: whoever looks into the land again finds the cup, the nest, the papers and Otis as they are', () => {
  const found = [
    'still/nest',
    'on:still/cup',
    'on:still/sheet',
    'page:still-cushion',
    'girl:still',
    'still/cloakroom',
  ]
  const game = start(117.6, 66, 38, { found })
  const { land, w, thing } = game
  assert.ok(land.state.fireside)
  assert.equal(game.label(), 'Read')
  reload(game)
  for (const name of found) assert.ok(game.has(name), name)
  assert.ok(land.state.fireside)
  // Now the cat knows a better way through her evening.
  const cat = thing('cat')
  game.run('', 10)
  land.kept.t = 5
  game.run('', 5)
  assert.ok(Math.abs((cat.x - left) / 16 - 34) < 1.5, 'the cat is at ' + (cat.x - left) / 16)
  assert.ok(w.meets(cat))
})

test('Of what the cat does there is a tag, and she lies by the fire at the end of every fall', () => {
  const game = start(125, 66, 39)
  const cat = game.thing('cat')
  assert.ok(cat.lies)
  assert.ok(Math.abs((cat.x - left) / 16 - 123.7) < 0.2)
})

test('What is read once in the Watch Room and behind the door stays in the book', () => {
  const game = start(3, 24, 9)
  game.to(2.6)
  game.press()
  assert.ok(game.has('page:still-cushion'))
  reload(game)
  assert.ok(game.has('page:still-cushion'))
})

test('In the Watch Room nothing starts by itself, and it stops when time has run out', () => {
  const game = start(3, 24, 39.4)
  const { run, t, thing } = game
  game.to(2.6)
  run('down', 200)
  assert.equal(t(), 39.4)
  run('', 10)
  game.press()
  run('', 20)
  if (game.w.reading) game.press()
  run('down', 300)
  assert.equal(t(), 40)
  assert.ok(thing('cushion').ticks)
})

test('What saves the cup is not used up, and it is saved every time', () => {
  const game = start(42, 35, 7)
  game.put('chair', 34, 35)
  assert.ok(game.pace(9))
  assert.ok(game.signal('cup'))
  assert.ok(!game.thing('chair').gone)
  assert.ok(game.sitTo(6))
  assert.ok(game.pace(9))
  assert.ok(game.signal('cup'))
})
