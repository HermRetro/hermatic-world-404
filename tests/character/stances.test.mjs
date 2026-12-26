import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import { figure, picture } from '../../src/character/figure.js'
import * as as from '../../src/character/stances.js'
import { armLength, leaning } from '../../src/character/limbs.js'
import {
  against,
  hauling,
  pacing,
  shoving,
  skidding,
  striding,
  tread,
} from '../../src/character/gait.js'
import { aloft, balancing, landed } from '../../src/character/leaps.js'
import { landing, leaping, running, strides } from '../../src/character/movement.js'
import originals from '../../src/character/movement.json' with { type: 'json' }
import { dropping, lifting, tossing, touching } from '../../src/character/acts.js'
import { climbing, clinging, laddering, pull, sliding } from '../../src/character/climbing.js'
import { clutching, holding } from '../../src/character/holding.js'
import { stances, hands, act } from '../../src/lands/kit/stance.js'
import { outline } from '../../src/lands/kit/parts/instruments/index.js'
import { open } from '../helpers/land.mjs'
import bench from '../lands/benches/stances.js'

// Counts the opaque pixels without a browser: 1 is black, 2 is white, 3 anything else.
class Frame {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.pixels = new Uint8Array(width * height)
  }
  getContext() {
    return this
  }
  fillRect(x, y, w, h) {
    const ink = this.fillStyle === '#000' ? 1 : this.fillStyle === '#fff' ? 2 : 3
    for (let row = y; row < y + h; row++)
      this.pixels.fill(ink, row * this.width + x, row * this.width + x + w)
  }
}
// The roll reads her picture back: black and white with nothing between them.
Frame.prototype.getImageData = function () {
  const colors = [0, 0xff000000, 0xffffffff, 0xff808080]
  return { data: Uint32Array.from(this.pixels, (ink) => colors[ink]) }
}
const original = globalThis.OffscreenCanvas
before(() => (globalThis.OffscreenCanvas = Frame))
after(() => (globalThis.OffscreenCanvas = original))

const rows = ({ pixels }) => [
  Math.floor(pixels.findIndex(Boolean) / 104),
  Math.floor(pixels.findLastIndex(Boolean) / 104),
]
const steps = (count, make) => Array.from({ length: count }, (_, i) => make(i / count))
const same = (a, b) => Buffer.compare(a.pixels ?? a, b.pixels ?? b) === 0

const onGround = {
  stand: [as.stand(), as.stand(1)],
  duck: [as.duck()],
  crawl: steps(16, as.crawl),
  lie: steps(12, as.lie),
  sit: [as.sit(), as.sit({ breath: 1, face: 'shut', tap: 1, tilt: -1 }), as.sit({ face: 'up' })],
  record: [as.record(), as.record(1)],
  sledge: [as.sledge(), as.sledge(3)],
  ride: [as.ride(), as.ride({ grip: true, sway: 3 })],
  brace: [as.brace(), as.brace(1, 3)],
  crank: steps(16, as.crank),
  walk: [0, 1].flatMap((foot) =>
    steps(14, (u) => striding({ foot, gone: Math.floor(u * 14), half: 14 })),
  ),
  hold: ['stick', 'umbrella', 'look', 'read'].map((hold) => holding(hold, as.stand())),
  reach: [
    [-10, 14],
    [2, 24],
    [-6, 30],
    [0, 34],
  ].map((to) => touching(to)),
  gestures: ['nod', 'tilt', 'no', 'startle', 'turn', 'shake'].flatMap((name) =>
    steps(12, (u) => as.during(as.clipNamed(name), u)),
  ),
  acts: [lifting([-6, 38]), lifting([-6, 38], 2), lifting([2, 20], 0.5), dropping, tossing].flatMap(
    (one) => steps(12, (u) => one.over(as.stand(), u)),
  ),
  stop: [skidding, against({ hit: 1 }), against({ push: 2 })],
  shove: steps(12, (u) => shoving(pacing(u * 24))),
  likeness: steps(8, (u) => as.walking('', u)).concat(as.holding('umbrella')),
  haul: steps(12, (u) => hauling(pacing(u * 24))),
  door: steps(12, (u) => pacing(u * 24)),
  down: [1, 3, 6].map((dip) => landed(balancing(dip), dip)),
}
const inTheAir = {
  dangle: [-2, 0, 2].map((swing) => as.dangle({ swing })),
  hang: [-4, -2, 0, 2, 4].map((sway) => as.hang(sway)),
  swing: [-4, -2, 0, 2, 4].map((sway) => as.swing(sway, sway / 3)),
  pump: [-1, -0.5, 0.5, 1].map((u) => as.pump(u)),
  glide: [-4, 0, 4].map((sway) => as.glide(sway, 1)),
  tread: steps(14, as.tread),
  stroke: steps(18, as.stroke),
  dive: steps(10, as.dive),
  rise: steps(14, (u) => as.dive(u, true)),
  run: steps(strides, (u) => running(u * strides)),
  jump: [leaping(-300), leaping(0), leaping(300), leaping(300, 1), landing],
  thrown: [-1, -0.5, 0, 0.5, 1].map(aloft),
  flying: ['up', 'top', 'fall'].map((kind) => as.moving('', kind)),
  climb: steps(16, (u) => climbing(u)),
  cling: steps(8, (u) => clinging(u)),
  slide: [sliding(), sliding(1)],
  clutch: ['stick', 'look'].map((hold) => clutching(hold, clinging(0))),
  ladder: steps(16, laddering),
  stair: steps(12, (u) => pacing(u * 24, 1)),
  bar: [-4, 0, 4].map((sway) => as.underBar(sway, 3)),
}

test('Every stance is a black and white picture of the usual size, and nothing is cut off', () => {
  for (const [name, poses] of Object.entries({ ...onGround, ...inTheAir }))
    for (const [n, one] of poses.entries()) {
      const { width, height, pixels } = picture(figure(one))
      assert.ok(width === 104 && height === 104, name)
      assert.ok(!pixels.includes(3), name)
      for (let i = 0; i < 104; i++)
        assert.ok(
          !pixels[i] && !pixels[i * 104] && !pixels[i * 104 + 103] && !pixels[103 * 104 + i],
          name + ' ' + n,
        )
    }
})

test('Whatever she does on the ground, she touches the line her boots always stood on', () => {
  for (const [name, poses] of Object.entries(onGround))
    for (const [n, one] of poses.entries())
      assert.equal(rows(picture(figure(one)))[1], 93, name + ' ' + n)
})

test('On a slope she lies along it: what is ahead comes down with the ground', () => {
  for (const make of [as.crawl(0.3), as.sit(), as.sledge(2), as.lie()])
    for (const bank of [-2, -1, 1, 2]) {
      const pose = leaning(make, bank)
      const ankle = ({ legs }) => legs[0].path[2][1]
      const ahead = make.legs[0].path[2][0] < 12
      assert.equal(Math.sign(ankle(pose) - ankle(make)), ahead ? Math.sign(bank) : -Math.sign(bank))
      const { pixels } = picture(figure(pose))
      for (let i = 0; i < 104; i++) assert.ok(!pixels[i] && !pixels[i * 104] && !pixels[i * 104 + 103])
    }
})

test('She fits where only she fits when she crawls or lies', () => {
  for (const one of [...onGround.crawl, ...onGround.lie])
    assert.ok(94 - rows(picture(figure(one)))[0] <= 40)
})

test('Loops close, and every drawing in them differs from the one before', () => {
  for (const [make, count] of [
    [as.crawl, 16],
    [as.crank, 16],
    [climbing, 16],
    [laddering, 16],
    [as.tread, 14],
    [as.stroke, 18],
  ]) {
    assert.ok(same(figure(make(0)), figure(make(1))))
    const seen = new Set(steps(count, (u) => Buffer.from(figure(make(u))).toString('latin1')))
    assert.ok(seen.size >= count / 2)
  }
})

function watch({ still = false, ...where }) {
  const game = open(bench, where)
  const draw = stances()
  const base = new Frame(104, 104)
  let time = 0
  const look = (event) => {
    time += 1 / 60
    return draw(base, game.g, game.h, event, { dt: 1 / 60, time, still, away: false })
  }
  const film = (keys, ticks) => {
    const pictures = []
    for (let i = 0; i < ticks; i += 2) {
      const from = game.events.length
      game.run(keys, 2)
      pictures.push(look(game.events[from]))
    }
    return pictures
  }
  return { ...game, base, look, film }
}
const floor = { x: 60850, y: 6676 }

test('Carried on something flat she sits as she does on the ground, and not on a stool over it', () => {
  const her = watch({ ...floor, still: true })
  const picture = (keys = '') => her.film(keys, 80).at(-1).pixels.slice()
  const seated = picture('down')
  Object.assign(her.h, { sit: 0, low: false })
  her.h.ride = { land: her.land.id, stance: 'rest', step() {} }
  assert.ok(same(picture(), seated))
  her.h.ride.stance = 'sit'
  assert.ok(!same(picture(), seated))
})

test('Standing still she is the girl she always was', () => {
  const her = watch(floor)
  for (const one of her.film('', 20)) assert.ok(one === her.base)
  her.film('right', 40)
  her.film('left+jump', 60)
  assert.ok(her.film('', 200).at(-1) === her.base)
})

test('She runs in the eight drawings she always had, fourteen in a second, whatever she carries', () => {
  const run = steps(strides, (u) => Buffer.from(picture(figure(running(u * strides))).pixels))
  assert.equal(run.length, 8)
  for (const carried of [null, { weight: 2 }]) {
    const her = watch({ x: 60700, y: 6676 })
    if (carried) her.w.carried = { ...her.thing('crate'), ...carried }
    her.film('', 60)
    const shown = her.film('right', 120).map(({ pixels }) => run.findIndex((one) => same(one, pixels)))
    assert.ok(!shown.includes(-1), 'something else than her run: ' + shown)
    const changes = shown.filter((one, i) => i && one !== shown[i - 1]).length
    assert.ok(Math.abs(changes - 14) <= 1, changes + ' drawings in a second')
    for (const [i, one] of shown.entries())
      if (i && one !== shown[i - 1]) assert.equal(one, (shown[i - 1] + 1) % 8)
  }
})

test('Below her head the original drawings are what is shown', () => {
  for (const [n, rows] of originals.run.entries()) {
    const sheet = figure(running(n))
    for (let j = 26; j < rows.length; j++)
      for (const [i, sign] of [...rows[j]].reverse().entries())
        if (sign !== '.')
          assert.equal(sheet[(j + 7) * 52 + i + 9], sign === 'K' ? 1 : 2, n + ': ' + i + ', ' + j)
  }
})

test('A foot that is down stays where it is', () => {
  for (const half of [12, 14])
    for (const foot of [0, 1])
      for (let gone = 0; gone <= tread; gone++) {
        const { legs } = striding({ foot, gone, half })
        const [x, y] = legs[1 - foot].path[2]
        assert.equal(x - gone, 3)
        assert.equal(y, 33)
      }
})

test('On a rope a hand that holds stays where it is, and always a hand or a boot holds', () => {
  const rope = 12
  const at = (u) => {
    const { arms, legs } = climbing(u)
    return [...arms, ...legs].map(({ path }) => path.at(-1))
  }
  for (let n = 0; n < pull; n++) {
    const [before, now] = [at(n / pull), at((n + 1) / pull)]
    const holds = before.map(([x], i) => x === rope && now[i][0] === rope)
    // She has come up by one pixel, so whatever holds is one row lower.
    for (const [i, on] of holds.entries())
      if (on) assert.ok(Math.abs(now[i][1] - before[i][1] - 1) <= 1, n + ' ' + i)
    assert.ok(
      before.some(([x]) => x === rope),
      'nothing holds at ' + n,
    )
  }
})

test('Her hands go no higher than the rope does', () => {
  for (const pose of [climbing(0, [26, 99]), clinging(0, [26, 99])])
    for (const { path } of pose.arms) assert.ok(path.at(-1)[1] >= 26)
})

test('Her arms are short, and none goes up to what she carries', () => {
  const poses = Object.entries({ ...onGround, ...inTheAir })
  for (const [name, list] of poses)
    for (const { arms, crownAt } of list)
      for (const { path } of arms) {
        const [[x, y], [u, v]] = [path[0], path.at(-1)]
        assert.ok(Math.hypot(u - x, v - y) <= armLength + 1, name)
        assert.ok(v > crownAt[1] + 10, name)
      }
})

test('She settles down and gets up through drawings that lie between', () => {
  const her = watch(floor)
  her.film('', 10)
  const down = her.film('down', 180)
  const tops = down.map((one) => rows(one)[0])
  assert.ok(new Set(down).size >= 8)
  for (let i = 1; i < tops.length; i++) assert.ok(Math.abs(tops[i] - tops[i - 1]) <= 12, 'at ' + i)
  const up = her.film('', 60)
  assert.ok(up[0] !== her.base && up.at(-1) === her.base)
})

test('With reduced motion a stance is one clear picture', () => {
  const her = watch({ ...floor, still: true })
  her.film('down', 80)
  assert.equal(new Set(her.film('down', 400)).size, 1)
  her.film('', 20)
  her.film('right+down', 20)
  assert.equal(new Set(her.film('right+down', 60)).size, 1)
})

test('Her hands are told in world pixels, mirrored with her and turned over with the world', () => {
  const her = watch({ x: 60030, y: 6676 })
  her.film('right', 18)
  her.film('use', 2)
  her.film('', 60)
  assert.ok(her.w.carried)
  const { left, right, load, front } = hands(her.h)
  assert.ok(left.x < her.h.x && right.x > her.h.x && front === right)
  assert.ok(her.h.y - left.y < 20 && Math.abs(load.x - her.h.x) <= 2)
  assert.ok(Math.abs(her.h.y - 33 - load.y) <= 1)
  her.h.turned = true
  assert.equal(hands(her.h).load.y - her.h.y, her.h.y - load.y - 1)
})

test('Turned over, her hair comes after her and settles, with reduced motion it is where it belongs', () => {
  const pictures = (still) => {
    const her = watch({ ...floor, still })
    her.film('', 10)
    const before = her.look()
    her.h.turned = true
    return { before, shown: Array.from({ length: 90 }, () => her.look()) }
  }
  const { before, shown } = pictures(false)
  // Four drawings of the roll, then the hair by itself, and in the end the picture she always has.
  assert.ok(new Set(shown).size >= 9)
  assert.ok(shown[24] !== before && shown.at(-1) === before)
  const calm = pictures(true)
  assert.ok(calm.shown.every((one) => one === calm.before))
})

test('Wound back, the tape shows what was shown before, last first', () => {
  const her = watch({ x: 60300, y: 6676 })
  const shown = []
  her.film('', 20)
  for (let i = 0; i < 20; i++) {
    const [one] = her.film('right+down', 2)
    shown.push({ x: her.h.x, one })
  }
  her.w.rewinding = () => {}
  for (const { x, one } of shown.reverse()) {
    her.h.x = x
    assert.ok(her.look() === one)
  }
})

test('A gesture asked for by a rule plays once and ends in her ordinary picture', () => {
  const her = watch(floor)
  her.film('', 10)
  act(her.h, 'nod')
  const pictures = her.film('', 120)
  assert.ok(new Set(pictures).size >= 3)
  assert.ok(pictures.at(-1) === her.base)
})

test('Reaching for the ring of an outline she stays whole', () => {
  const her = watch(floor)
  const lines = [[[0, 0], [20, 0]]] // prettier-ignore
  her.w.add(her.land, { ...outline({ id: 'line', lines, ring: [6, -8] }), x: her.h.x, y: her.h.y })
  her.film('', 20)
  const pictures = [her.look('operate'), ...her.film('', 40)].filter((one) => one !== her.base)
  assert.ok(pictures.length > 10)
  const inked = pictures.map(({ pixels }) => pixels.filter(Boolean).length)
  for (const one of inked) assert.ok(one > 0.8 * Math.max(...inked), 'a part of her is missing')
})
