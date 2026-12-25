import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench, { daybook } from '../benches/words.js'
import { person } from '../../../src/lands/kit/parts/folk/person.js'
import { looks } from '../../../src/lands/kit/parts/folk/index.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { broken, measure, sizeOf, whole, wrap } from '../../../src/lands/kit/text/write.js'
import { berth } from '../../../src/lands/kit/text/speech.js'
import { collected, shelf } from '../../../src/lands/kit/text/pages.js'
import { spoken } from '../../../src/lands/kit/text/front.js'

const [left, top] = bench.at
const at = (col, floor = 0) => ({ x: left + col * 16, y: top + floor * 320 + 240 })

// A small land with somebody in the middle of it, and whatever else is needed.
const row = '#' + '.'.repeat(38) + '#'
const alone = (things, ground = 'a'.padStart(20, '.')) => ({
  id: 'alone',
  at: [48000, 6404],
  look: bench.look,
  rooms: [
    {
      at: [0, 0],
      map: [
        ...Array(2).fill('#'.repeat(40)),
        ...Array(13).fill(row),
        '#' + ground.padEnd(38, '.') + '#',
        ...Array(4).fill('#'.repeat(40)),
      ].join('\n'),
      things,
    },
  ],
})
const beside = { x: 48000 + 19 * 16, y: 6404 + 240 }

const press = ({ run }) => {
  run('use')
  run('', 2)
}
// Hears somebody out and says what was said.
function listen(game) {
  const said = []
  press(game)
  for (let n = 0; n < 40 && game.w.line; n++) {
    if (said.at(-1) !== game.w.line.text) said.push(game.w.line.text)
    press(game)
  }
  return said.join(' ')
}

test('Text wraps between words, keeps its breaks and cuts what is too long', () => {
  const lines = wrap('Mind the third plank. We’re not on speaking terms.\nTruly.', 80)
  for (const line of lines) assert.ok(measure(line.replace(/[.,]$/, '')) <= 80, line)
  assert.equal(lines.at(-1), 'Truly.')
  assert.equal(lines.slice(0, -1).join(' '), 'Mind the third plank. We’re not on speaking terms.')
  assert.ok(wrap('Llanfairpwllgwyngyllgogerychwyrndrobwll', 60).length > 2)
})

test('Every letter the texts need is drawn, in every hand', () => {
  const all = Array.from({ length: 95 }, (_, n) => String.fromCharCode(32 + n)).join('')
  for (const font of ['plain', 'lean', 'child', 'small', 'bold']) {
    const unknown = sizeOf(font).glyph('?')
    for (const letter of all + 'éèüöäñ’“”—…½♪→')
      if (letter !== '?' && letter !== ' ')
        assert.ok(sizeOf(font).glyph(letter) !== unknown, font + ' has no ' + letter)
  }
})

test('Broken letters are cut by one rule and can be put back', () => {
  const text = broken('Mind the gap 40')
  assert.notEqual(text, 'MIND THE GAP 40')
  assert.equal(whole(text), 'MIND THE GAP 40')
  const plain = sizeOf('plain').glyph('B').rows
  const slipped = sizeOf('plain').glyph(broken('B')).rows
  assert.deepEqual(
    slipped.slice(4, 8).map((one) => one.slice(1)),
    plain.slice(0, 4),
  )
  // No two of them look alike, or nobody could learn them.
  const faces = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].map((letter) =>
    sizeOf('plain').glyph(broken(letter)).rows.join('/'),
  )
  assert.equal(new Set(faces).size, faces.length)
})

test('A plate stays in the picture and off her face, on every phone', () => {
  for (const [W, H] of [
    [142, 370],
    [170, 370],
    [570, 320],
    [1560, 320],
  ])
    for (let x = 0; x <= W; x += 11)
      for (let gap = -90; gap <= 90; gap += 15)
        for (const lines of [1, 2, 4]) {
          const size = { w: Math.min(178, W - 30) + 14, h: lines * 11 + 9 }
          const mouth = { x: x + gap, y: H * 0.6, h: 38 }
          const her = { x, y: H * 0.6, h: 40 }
          const spot = berth({ W, H }, size, mouth, her)
          assert.ok(spot.x >= 0 && spot.x + spot.w <= W && spot.y >= 0 && spot.y + spot.h <= H)
          const covers =
            spot.x < her.x + 8 &&
            spot.x + spot.w > her.x - 8 &&
            spot.y < her.y &&
            spot.y + spot.h > her.y - 38
          assert.ok(!covers, [W, x, gap, lines].join(' '))
        }
})

test('A plate stays off the buttons, on a computer and on a phone held upright or sideways', () => {
  // Up over the two ways on the left, E, Down and Jump on the right, as world.css lays them out.
  const at = (W, H, side) => {
    const left = W * 0.052
    return [
      { x: left, y: H - 20 - 2 * side - 6, w: 2 * side + 4, h: side },
      { x: left, y: H - 20 - side, w: 2 * side + 4, h: side },
      { x: W - left - side, y: H - 20 - 2 * side - 6, w: side, h: side },
      { x: W - left - 2 * side - 4, y: H - 20 - side, w: 2 * side + 4, h: side },
    ]
  }
  const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  for (const [W, H, side] of [
    [170, 370, 26],
    [570, 320, 28],
    [690, 320, 36],
  ])
    for (let x = 0; x <= W; x += 11)
      for (let up = -40; up <= H + 60; up += 20)
        for (const lines of [1, 2, 4]) {
          const size = { w: Math.min(178, W - 30) + 14, h: lines * 11 + 9 }
          const her = { x: W / 2, y: H * 0.64, h: 40 }
          const buttons = at(W, H, side)
          const spot = berth({ W, H }, size, { x, y: up, h: 38 }, her, buttons)
          const where = [W, x, up, lines].join(' ')
          assert.ok(!buttons.some((button) => over(spot, button)), 'a button: ' + where)
          assert.ok(!over(spot, { x: her.x - 8, y: her.y - 38, w: 16, h: 38 }), 'her: ' + where)
        }
})

test('A line arrives, is finished with E, goes on with E and ends', () => {
  const game = open(
    alone({ a: person({ id: 'a', look: 'mender', says: [['First of all.', 'And then.']] }) }),
    beside,
  )
  const { w, run, thing } = game
  run('', 10)
  press(game)
  assert.equal(w.line.text, 'First of all.')
  assert.ok(thing('a').telling)
  press(game)
  assert.equal(w.line.whole, true)
  press(game)
  assert.equal(w.line.text, 'And then.')
  run('', 600)
  assert.ok(w.line === null)
  assert.equal(thing('a').telling, null)
})

test('Whatever says something is heard with a note that can be played', () => {
  const said = 'Whatever this is, it has a good deal to say about planks.'
  for (const [voice, note] of [
    [-4, -4],
    [undefined, 0],
    ['bell', 0],
    [{ text: said }, 0],
  ]) {
    const game = open(alone({ a: { ...jar({ id: 'a' }), voice } }), beside)
    game.w.say(said, game.thing('a'))
    game.w.noises.length = 0
    game.run('', 120)
    const heard = game.w.noises.filter(({ sound }) => sound === 'talk')
    assert.ok(heard.length > 1)
    for (const one of heard) assert.equal(one.note, note)
  }
})

test('What is said and read can be told to whoever does not see it', () => {
  const game = open(bench, at(26))
  const { w, run } = game
  assert.equal(spoken(w), '')
  run('right', 14)
  run('', 10)
  press(game)
  assert.equal(spoken(w), 'Lost: one glove, right, thrown away in temper. N.')
  press(game)
  assert.ok(w.paper === null)
  w.say(['Yes.', broken('no')], null)
  assert.equal(spoken(w), 'Yes. NO')
})

test('A sign says what it says once she is beside it', () => {
  const { w, run } = open(bench, at(4))
  run('', 10)
  assert.equal(spoken(w), 'Lower Street\n(was Upper)')
})

test('People say something new, and what fits best comes first', () => {
  const game = open(
    alone({
      a: person({
        id: 'a',
        look: 'station',
        says: [
          'Plain.',
          { first: true, say: 'Hello.' },
          { when: 'gate', say: 'It opened.' },
          { saw: 'jump', say: 'You jumped.' },
          { quiet: true, say: 'Quiet.' },
          { hour: [18, 23], say: 'Evening.' },
        ],
      }),
    }),
    beside,
  )
  const { w, land, run, thing } = game
  run('', 70)
  thing('a').hour = 12
  assert.equal(listen(game), 'Hello.')
  assert.equal(listen(game), 'Plain.')
  w.set(land, 'gate', true)
  assert.equal(listen(game), 'It opened.')
  run('jump', 100)
  run('', 20)
  assert.equal(listen(game), 'You jumped.')
  run('down', 200)
  run('down+use', 1)
  assert.equal(w.line.text, 'Quiet.')
})

test('She cannot walk away with a promise: a line left behind is said again', () => {
  const game = open(
    alone({
      a: person({
        id: 'a',
        look: 'diver',
        says: [{ say: 'Here is a long one, take a seat.', sets: 'done' }],
      }),
    }),
    beside,
  )
  const { w, land, run } = game
  run('', 10)
  press(game)
  run('left', 110)
  assert.ok(w.line === null)
  assert.ok(!w.on(land, 'done'))
  run('right', 110)
  run('', 10)
  assert.equal(listen(game), 'Here is a long one, take a seat.')
  assert.ok(w.on(land, 'done'))
})

const taker = () =>
  person({
    id: 'a',
    look: 'beekeeper',
    says: ['No.', { has: 'jar', say: 'Thank you again.' }, { carrying: 'crate', say: 'Not that.' }],
    wants: { jar: { say: 'Ah.', sets: 'fed', gives: 'cable' } },
  })

test('She hands over what is wanted, and it stays handed over', () => {
  const land = alone({ a: taker(), b: jar({ id: 'jam' }) }, 'b..a'.padStart(20, '.'))
  const game = open(land, { x: 48000 + 17 * 16, y: 6404 + 240 })
  const { w, h, run, thing } = game
  run('', 10)
  run('use')
  assert.equal(w.carried?.name, 'jam')
  run('right', 30, () => h.x > 48000 + 18.6 * 16)
  run('', 30)
  assert.equal(w.target(h)?.label, 'Give')
  press(game)
  assert.ok(!w.carried)
  assert.equal(w.line.text, 'Ah.')
  press(game)
  press(game)
  assert.ok(w.on(game.land, 'fed'))
  assert.ok(w.gear.has('cable'))
  assert.equal(listen(game), 'Thank you again.')
  // The same after a save.
  const later = open(land, { ...beside, found: [...w.found] })
  later.run('', 10)
  assert.equal(later.thing('jam'), undefined)
  assert.equal(thing('jam'), undefined)
})

test('A gift is given once and lies there for her', () => {
  const game = open(bench, at(31, 2))
  const { w, run } = game
  run('', 4)
  assert.equal(listen(game), 'Here. It’s heavier than it looks.')
  run('', 60)
  const gift = game.land.things.find((it) => it.what === 'jar' && it.fresh && !it.gone)
  assert.ok(gift)
  press(game)
  assert.ok(w.carried === gift)
  assert.equal([...w.found].filter((name) => name.includes('/gave/')).length, 1)
})

test('A paper goes into her book for good, a journal keeps its gaps', () => {
  const game = open(bench, at(74))
  const { w, run, thing } = game
  run('', 4)
  press(game)
  assert.equal(w.paper.title, 'Day Book')
  assert.deepEqual(
    collected(w).map((page) => page.id),
    [daybook.fire.id],
  )
  const [book] = shelf(w)
  assert.equal(book.title, 'Day Book')
  assert.deepEqual(
    book.pages.map((page) => !!page),
    [false, true],
  )
  run('jump')
  assert.ok(w.paper === null)
  run('', 200)
  assert.equal(thing(daybook.fire.id).kind.prompt(thing(daybook.fire.id), w), null)
})

test('A long paper is turned with left and right, and closed with a jump', () => {
  const game = open(bench, at(66, 2))
  const { w, h, run } = game
  run('', 4)
  press(game)
  const x = h.x
  assert.ok(w.paper.leaves.length > 2)
  run('right', 30)
  assert.equal(w.paper.leaf, 1)
  run('', 2)
  run('left', 30)
  assert.equal(w.paper.leaf, 0)
  run('', 2)
  run('jump', 2)
  assert.ok(w.paper === null)
  assert.equal(h.x, x)
})

test('People walk to where they are wanted and are simply there after a while', () => {
  const spec = person({ id: 'a', look: 'postman', at: [{ when: 'post', to: [8, 0], face: -1 }] })
  const game = open(alone({ a: spec }), beside)
  const { w, land, run, thing } = game
  const it = thing('a')
  const home = it.x
  run('', 10)
  w.set(land, 'post', true, true)
  run('', 120)
  assert.ok(it.x > home + 20 && it.x < home + 60)
  run('', 500)
  assert.ok(Math.abs(it.x - home - 128) < 1)
  assert.equal(it.dir, -1)
  const later = open(alone({ a: spec }), { ...beside, found: [...w.found] })
  later.run('', 2)
  assert.ok(Math.abs(later.thing('a').x - home - 128) < 1)
})

test('Nobody walks off an edge or through a wall', () => {
  const spec = person({ id: 'a', look: 'gauge', strolls: [-30, 30] })
  const { run, thing } = open(alone({ a: spec }), beside)
  let low = Infinity
  let high = 0
  run('', 5000, () => {
    const { x, y } = thing('a')
    low = Math.min(low, x)
    high = Math.max(high, x)
    assert.equal(y, beside.y + 16)
    return false
  })
  assert.ok(low >= 48000 + 16 && low < beside.x - 100, String(low))
  assert.ok(high <= 48000 + 39 * 16 && high > beside.x + 40, String(high))
})

test('Asleep, only noise or a hand on the sleeve wakes them', () => {
  const spec = person({ id: 'a', look: 'clockmaker', sleeps: [0, 24], says: ['Mm.'] })
  const game = open(alone({ a: spec }), beside)
  const { w, h, run, thing } = game
  run('', 10)
  assert.equal(w.target(h).label, 'Wake')
  w.call('bell', h.x, h.y)
  run('', 2)
  assert.equal(w.target(h).label, 'Talk')
  assert.ok(!thing('a').sleeping)
})

test('A person of the old page is not there today', () => {
  const { w, h, run, thing } = open(bench, at(56, 2))
  run('', 4)
  assert.ok(thing('keeper'))
  assert.notEqual(w.target(h)?.it.name, 'keeper')
})

test('A misspelt condition is found when the land is read, not when it is played', () => {
  assert.throws(() => person({ id: 'a', look: 'diver', says: [{ frist: true, say: 'Hm.' }] }), /frist/)
  assert.throws(() => person({ id: 'a', look: 'dvier' }), /dvier/)
})

test('Everybody has a face, a height and a voice of their own', () => {
  const all = Object.entries(looks)
  assert.ok(all.length >= 10)
  for (const [name, look] of all) {
    assert.ok(look.tall > 24 && look.tall < 64, name)
    assert.equal(typeof look.voice, 'number', name)
  }
})

test('Somebody on a lift rides along and has a weight', () => {
  const lift = {
    kind: {
      box: (it) => ({
        left: it.x - 24,
        right: it.x + 24,
        top: Math.round(it.y) - 16,
        bottom: Math.round(it.y),
      }),
      step: (it, w, dt) => it.y > it.homeY - 60 && w.glide(it, it.x, it.y - 60 * dt),
    },
    id: 'lift',
  }
  const spec = person({ id: 'a', look: 'counter', dy: -16 })
  const game = open(alone({ a: [lift, spec] }), { x: 48000 + 12 * 16, y: 6404 + 240 })
  const { w, run, thing } = game
  run('', 30)
  assert.ok(thing('a').under === thing('lift'))
  run('', 200)
  assert.equal(thing('a').y, Math.round(thing('lift').y) - 16)
  assert.ok(thing('a').y < 6404 + 256 - 70)
  assert.equal(w.load(thing('lift')), 1)
})

test('A hanging sign swings when she bumps it and comes to rest', () => {
  const { w, h, run, thing } = open(bench, at(41))
  const it = thing('H')
  h.y = it.y + 50
  h.vx = 196
  h.x = it.x
  run('right', 2)
  let most = 0
  run('', 60, () => {
    most = Math.max(most, Math.abs(it.sway))
    return false
  })
  assert.ok(most > 1 && most <= 9, String(most))
  run('', 1500)
  assert.ok(Math.abs(it.sway) < 1)
  assert.ok(w.line === null)
})
