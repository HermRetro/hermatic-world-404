import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/unfinished/index.js'
import { dimmed } from '../../src/lands/unfinished/parts/lamp-behind.js'
import { potsOf } from '../../src/lands/unfinished/parts/pot.js'

// Who lives in the Unfinished and what is hidden there, with keys. Columns and rows are those of the plan; a row here
// is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

/** She stands somewhere, on her `visit`th visit. `kept` is what the land remembers, `found` what the world does. */
function begin(col, row, { kept = {}, visit = 1, ...more } = {}) {
  const game = open('unfinished', { ...at(col, row), kept: { ...def.fresh, ...kept }, ...more })
  const { h, w, land, run } = game
  w.recount({ unfinished: visit - 1 })
  run('', 30)
  return {
    ...game,
    to(goal, seconds = 12) {
      const x = at(goal, 0).x
      const key = x > h.x ? 'right' : 'left'
      const there = run(key, seconds * 120, () => (h.x - x) * (key === 'right' ? 1 : -1) >= -3)
      run('', 12)
      assert.ok(there, 'to column ' + goal + ', but she is at ' + where(h))
    },
    /** She stands on something that is only there since ink is. */
    onto(col, row) {
      Object.assign(h, { ...at(col, row), vx: 0, vy: 0, ground: null })
      h.y -= 4
      run('', 30)
    },
    press(label) {
      if (label) assert.equal(w.target(h)?.label, label, 'at ' + where(h))
      run('use', 1)
      run('', 6)
    },
    /** One pot on her head, as if she had just brought it. */
    bring() {
      const pot = potsOf(land).find((one) => !one.gone)
      Object.assign(pot, { x: h.x + 6 * h.dir, y: h.y, vx: 0, vy: 0, asleep: 0 })
      run('', 2)
      run('use', 1)
      run('', 30)
      assert.equal(w.carried?.what, 'pot')
    },
    on: (name) => w.on(land, name),
    any: (name) => land.things.find((it) => it.name === name),
    /** Saved, loaded and come back, on the visit after this one or on the same day. */
    later: ({ to = [colOf(h.x), rowOf(h.y)], days = 1 } = {}) =>
      begin(...to, { ...more, visit: visit + days, kept: { ...land.kept }, found: [...w.found] }),
  }
}

test('One leaf of the tree is square: it falls out, comes along, and out of the drawer fly moths', () => {
  const game = begin(68, 34)
  const { w, run, land } = game
  const square = land.things.find((it) => it.kind.square && it.art === 'unfinished-1')
  assert.ok(square.gone, 'nobody can take it while it is a leaf')
  game.bring()
  game.to(70)
  game.press('Pour')
  assert.ok(
    run('', 600, () => !square.gone),
    'with ink it is out of the tree',
  )
  assert.ok(
    run('down', 120 * 14, () => w.found.has('square:unfinished-1')),
    'it comes to whoever sits',
  )
  run('', 30)

  const home = begin(58, 48, { found: ['square:unfinished-1', 'with:unfinished-1'] })
  assert.ok(
    home.run('', 120 * 12, () => home.w.found.has('home:unfinished-1')),
    'into the front of the drawer',
  )
  assert.ok(home.run('', 240, () => home.any('moths').out))
  home.run('', 200)
  assert.equal(home.any('stuck-drawer').out, 1)
  const again = home.later()
  assert.ok(again.any('moths').out && again.any('stuck-drawer').out === 1, 'and so it stays')
})

test('Through the screen she walks into the hill, lets go, and the line writes one word for each visit', () => {
  const game = begin(66, 34, { gear: ['handheld'] })
  const { h, run, land, w } = game
  run('left', 2)
  run('use', 40)
  assert.ok(h.old)
  assert.ok(
    run('use+left', 1200, () => colOf(h.x) <= 53),
    'she is at ' + where(h),
  )
  run('', 120)
  assert.ok(!h.old && h.ground, 'she stands inside, at ' + where(h))
  assert.equal(rowOf(h.y), 36)
  game.press('Pull')
  assert.equal(land.kept.line, 1)
  assert.equal(w.beside.text, 'hello')
  run('', 200)
  assert.notEqual(w.target(h)?.label, 'Pull', 'one word a visit')

  const next = game.later({ to: [53, 36] })
  next.press('Pull')
  assert.equal(next.w.beside.text, 'again')
  const last = begin(53, 36, { kept: { line: 6, lined: 6 }, visit: 7 })
  last.press('Pull')
  assert.equal(last.land.kept.line, 7, 'then it draws')
})

test('Out of the hill she comes as she came in, and nowhere else can she let go inside it', () => {
  const game = begin(53, 36, { gear: ['handheld'] })
  const { h, run } = game
  game.press('Pull')
  run('right', 8)
  run('use', 40)
  assert.ok(h.old, 'there is room for the screen')
  assert.ok(
    run('use+right', 1200, () => colOf(h.x) >= 67),
    'she is at ' + where(h),
  )
  run('', 200)
  assert.ok(h.ground && colOf(h.x) >= 66, 'she is at ' + where(h))
  assert.ok(!h.old)
})

test('Past the end of the paper somebody sits on the old line and waves with a pencil', () => {
  const { w, h, run } = begin(222, 34, { gear: ['handheld'] })
  run('right', 2)
  run('use', 40)
  run('use+right', 120 * 6, () => w.found.has('girl:unfinished'))
  assert.ok(w.found.has('girl:unfinished'), 'she is at ' + where(h))
})

test('Whoever lets go of the screen over the hollow falls onto a sheet that throws her up again', () => {
  const game = begin(228, 36)
  const { run, h } = game
  game.onto(231, 35)
  let high = Infinity
  run('', 240, () => {
    if (h.vy < 0) high = Math.min(high, h.y)
    return false
  })
  assert.ok(high < at(0, 35).y, 'up again to ' + high)
})

test('The cat in the upper window: its ring is there in the light too, and with ink it is a cat', () => {
  const game = begin(189, 32, { kept: { fills: ['house<house'], good: ['house'] } })
  const { run } = game
  assert.ok(game.any('cat').gone)
  assert.equal(
    game.any('cat-lines').seen(game.any('cat-lines'), game.w),
    false,
    'no lines while the lamp is on',
  )
  game.bring()
  game.press('Pour')
  run('', 200)
  assert.ok(game.any('cat-lines').real)
  assert.ok(!game.any('cat').gone)
})

test('With a cable the lamp behind everything goes out, and with that one sees who sits in the window', () => {
  const game = begin(70, 54, { gear: ['cable'] })
  const { run, w, land } = game
  game.press()
  game.to(77)
  run('right', 1)
  game.press()
  assert.ok(run('', 240, () => game.on('unplugged')))
  run('', 240)
  assert.equal(dimmed(w, land), 1)
  const lines = game.any('cat-lines')
  assert.ok(lines.seen(lines, w))
  game.press()
  assert.ok(
    run('', 400, () => dimmed(w, land) === 0),
    'and it comes on again',
  )
})

test('The stamp says that it is in order, and by the next visit somebody has asked', () => {
  const game = begin(77, 30)
  game.press('Press')
  game.run('', 120)
  assert.equal(game.land.kept.stamped, 1)
  assert.ok(game.w.found.has('unfinished/stamp'))
  assert.equal(game.later().land.kept.stamped, 1)
})

test('From the top of the tree one gets to the stamp', () => {
  const game = begin(72, 33, { kept: { fills: ['tree<tree'], good: ['tree'] } })
  const { run, h } = game
  game.onto(72, 33)
  assert.equal(rowOf(h.y), 33)
  run('right+jump', 10)
  run('right+jump', 60)
  run('right', 60, () => rowOf(h.y) === 30 && h.ground)
  assert.equal(rowOf(h.y), 30, 'she is at ' + where(h))
})

test('From the roof of the house one gets to the book of visitors', () => {
  const game = begin(188, 27, { kept: { fills: ['house<house'], good: ['house'] } })
  const { run, h, w } = game
  game.onto(188, 27)
  assert.equal(rowOf(h.y), 27)
  run('right', 40, () => h.x > at(190, 0).x)
  run('right+jump', 60, () => h.ground && rowOf(h.y) === 24)
  run('right', 120, () => rowOf(h.y) === 24 && colOf(h.x) >= 193)
  run('', 20)
  assert.equal(rowOf(h.y), 24, 'she is at ' + where(h))
  game.to(194)
  game.press()
  assert.ok(w.found.has('page:visitors-8'))
})

test('In the fold of the sheet three stubs wake and draw her, each time she asks', () => {
  const game = begin(37, 9)
  const { run, w } = game
  game.press('Wake')
  assert.ok(run('', 600, () => w.found.has('unfinished/litter')))
  run('', 400)
  assert.equal(w.target(game.h)?.label, 'Wake')
  assert.ok(w.found.has('unfinished/litter') && game.later().w.found.has('unfinished/litter'))
})

const evening = ['lamp', 'somebody', 'table', 'chair']
const set = (names, good = names) => ({ fills: names.map((one) => one + '<' + one), good })

test('Whoever stays has a stall on the next visit, and the bread is square', () => {
  const day = begin(160, 36, { kept: set(evening), found: ['item:ink'] })
  day.run('', 120)
  assert.ok(day.on('stays'))
  assert.ok(!day.on('stall'), 'not on the same day')
  assert.equal(day.land.kept.stayed, 1)
  const next = day.later()
  next.run('', 60)
  assert.ok(next.on('stall'))
  next.to(166)
  next.press('Take')
  assert.ok(next.w.time - next.any('stall').at < 1)
  const gone = begin(160, 36, { kept: { stayed: 1 }, visit: 4 })
  gone.run('', 60)
  assert.ok(!gone.on('stall'), 'without ink nobody bakes')
})

test('With everything filled for good the eraser and the pencil sit by the fire, until something is taken back', () => {
  const all = def.things
    .flat(Infinity)
    .filter((it) => it.kind?.outline && it.mouth && !it.last && !it.on)
    .map((it) => it.id)
  assert.ok(all.length > 12 && all.includes('cat-lines'))
  const game = begin(90, 36, { kept: { ...set(all), pots: Array(4).fill('ink-shelf') } })
  const { run, w, land } = game
  assert.ok(
    run('', 120 * 4, () => game.on('all')),
    'they sit',
  )
  assert.ok(game.any('eraser').gone && game.any('pencil').gone)
  assert.ok(w.found.has('unfinished/fireside'))
  run('', 60)
  assert.equal(land.kept.deeds, 101, 'one drawing on this visit')
  const next = game.later()
  next.run('', 240)
  assert.equal(next.land.kept.deeds, 202, 'and one more on the next')
  const less = game.later({ days: 0 })
  Object.assign(less.any('chair'), { real: false })
  assert.ok(less.run('', 240, () => !less.on('all')))
  assert.ok(!less.any('eraser').gone && !less.any('pencil').gone)
})

test('A dot at the very end is there for good, and there is an end to it', () => {
  const game = begin(236, 36)
  game.press('Draw')
  assert.equal(game.land.kept.dots, 1)
  assert.equal(game.later().land.kept.dots, 1)
  const full = begin(236, 36, { kept: { dots: 40 } })
  assert.notEqual(full.w.target(full.h)?.label, 'Draw')
})

test('The large balls throw her and all eleven drawings come out of the five folded bundles', () => {
  const game = begin(16, 52)
  const { h, run } = game
  game.onto(16, 53)
  let high = Infinity
  run('', 240, () => {
    if (h.vy < 0) high = Math.min(high, h.y)
    return false
  })
  assert.ok(high < at(0, 54).y, 'up to ' + high)
  const balls = game.land.things.filter((it) => it.sheet?.text && it.r)
  assert.equal(balls.length, 5)
  const opened = new Set()
  for (const ball of balls) {
    for (const page of ball.sheets) {
      ball.kind.use(ball, game.w)
      assert.equal(game.w.beside.text, page.text)
      opened.add(page.text)
    }
    ball.kind.use(ball, game.w)
    assert.equal(game.w.beside.text, ball.sheets[0].text)
  }
  assert.equal(opened.size, 11)
})

test('The paper dolls do what she does, and for whoever sits with them there is a place', () => {
  const game = begin(115, 36)
  const { run, w } = game
  const row = game.any('dolls')
  run('jump', 1)
  assert.ok(run('', 120, () => row.moods.includes('jump')))
  run('', 200)
  assert.ok(
    run('down', 120 * 9, () => row.more === 1),
    'she has a place',
  )
  assert.ok(w.found.has('unfinished/dolls'))
  assert.equal(game.later().any('dolls').more, 1)
})

test('Everything small answers to E, and none of it opens a sheet to read or locks her in', () => {
  const game = begin(120, 36)
  const { land, w, h, run } = game
  const small = land.things.filter(
    (it) => it.kind.wants && !it.kind.outline && !it.gone && it.era !== 'then',
  )
  const seen = new Map()
  const answered = new Set()
  for (const it of small) {
    const file = it.kind
    if (seen.has(file) && it.word === seen.get(file)) continue
    if (!it.kind.use || !it.kind.prompt || it.what || it.kind.always) continue
    if (!it.prompt && !it.kind.prompt(it, w)) continue
    seen.set(file, it.word)
    Object.assign(h, { x: it.x, y: it.y, vx: 0, vy: 0 })
    run('', 4)
    const target = w.target(h)
    if (target?.it !== it && target?.thing !== it) continue
    run('use', 1)
    run('', 30)
    assert.ok(!w.paper, it.name)
    answered.add(file)
  }
  const silent = [...seen.keys()].filter((file) => !answered.has(file)).length
  assert.ok(answered.size > 8 && silent < 4, `${answered.size} kinds answered, ${silent} did not`)
})

test('Maybe talks about what has happened: bread with corners, a cat, a tick, somebody on her hat', () => {
  const heard = (more, { found = [], on = [], visit = 2, act } = {}) => {
    const kept = { ...set([...evening, ...more]), stayed: 1 }
    const met = ['unfinished/maybe/met', 'item:ink', 'on:unfinished/supper', 'unfinished/supper']
    const game = begin(182, 36, { kept, visit, found: [...met, ...found] })
    for (const name of on) game.w.set(game.land, name, true)
    act?.(game)
    game.run('', 400)
    // On the other side of the counter: there E takes a slice.
    game.to(169)
    const all = new Set()
    for (let n = 0; n < 30; n++) {
      game.run('', 60)
      if (game.w.line) all.add(game.w.line.text)
      if (!game.w.line && game.w.target(game.h)?.label === 'Talk') game.run('use', 1)
      game.run('', 40)
      if (game.w.line) all.add(game.w.line.text)
    }
    return [...all].join(' ')
  }
  assert.match(heard([]), /corners/)
  assert.match(heard(['cat-lines']), /order that/)
  assert.match(heard([], { on: ['checked'] }), /still says maybe/)
  assert.match(heard([], { found: ['on:road/home-unfinished'] }), /flour up to my elbows/)
  assert.match(
    heard([], { found: ['home:unfinished-1'], act: (game) => game.bring() }),
    /somebody reading it/,
  )
})
