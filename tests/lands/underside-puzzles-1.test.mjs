import assert from 'node:assert/strict'
import test from 'node:test'
import underside from '../../src/lands/underside/index.js'
import { look } from '../../src/lands/underside/look.js'
import { lands } from '../../src/stream/rules.js'
import { open } from '../helpers/land.mjs'

// The first six puzzles, played with keys: right, and wrong in all the ways somebody might.
const [left, top] = underside.at
const col = (h) => (h.x - left) / 16
const row = (h) => (h.y - top) / 16
const where = (h) => col(h).toFixed(1) + ',' + row(h).toFixed(1) + (h.turned ? ' turned' : '')

/** Her in the middle of a column with her feet at the upper edge of a row; `turned` she hangs from there. */
function at(c, r, { turned = false, ...more } = {}) {
  const [x, y] = [left + 16 * c + 8, top + 16 * r]
  const game = open('underside', { x, y, ...more })
  Object.assign(game.h, { x, y, vx: 0, vy: 0, ground: null, turned, lastFloor: y })
  game.run('', 20)
  return game
}
/** What is kept is all that comes back. */
function again({ w }, c, r, more = {}) {
  const saved = JSON.parse(JSON.stringify(lands().keep(w)))
  return at(c, r, { found: saved.found, kept: saved.kept?.underside, ...more })
}

// ---- the bucket

test('A bucket set down gently stays full, and one that lands hard turns her over and not itself', () => {
  const { h, w, run, thing } = at(125, 14)
  const pail = thing('bucket-floor')
  assert.ok(pail.full && !pail.turned)
  run('right', 200, () => Math.abs(h.x - pail.x) < 10)
  run('use', 2)
  assert.equal(w.carried === pail, true)
  run('left', 14)
  run('', 10)
  run('use', 2)
  run('', 60)
  assert.ok(pail.full && !w.carried, 'set down')
  run('use', 2)
  assert.equal(w.carried === pail, true)
  run('up+use', 2)
  run('down', 200, () => h.turned)
  assert.ok(h.turned, 'turned over by it: ' + where(h))
  assert.ok(!pail.full && !pail.turned)
  run('', 120)
  assert.ok(h.ground && h.turned && row(h) < 5.2, where(h))
})

test('Thrown up over her own head it comes back to her hands, full', () => {
  const { h, w, run, thing } = at(126, 14)
  const pail = thing('bucket-floor')
  run('use', 2)
  run('up+use', 2)
  run('', 240, () => w.carried === pail)
  assert.equal(w.carried === pail, true)
  assert.ok(pail.full && !h.turned)
})

test('A tap fills it at once when she holds it out, and by itself when it stands there long enough', () => {
  const { h, w, run, thing } = at(126, 14)
  const pail = thing('bucket-floor')
  const empty = () => Object.assign(pail, { full: false, pose: 0 })
  run('use', 2)
  empty()
  run('left', 200, () => h.x < thing('tap-floor').x - 6)
  run('', 10)
  run('use', 2)
  assert.ok(pail.full && w.carried === pail, 'held out')
  const other = at(140, 14)
  const alone = other.thing('bucket-floor')
  Object.assign(alone, { full: false, pose: 0 })
  assert.ok(other.run('', 120 * 25, () => alone.full))
})

test('The bucket of the ceiling stands on the ceiling, and works the other way round', () => {
  const { h, w, run, thing } = at(127, 5, { turned: true })
  const pail = thing('bucket-ceiling')
  assert.ok(pail.turned && Math.abs(pail.y - pail.h - (top + 80)) < 2, String((pail.y - top) / 16))
  assert.ok(h.turned && h.ground)
  run('use', 2)
  assert.equal(w.carried === pail, true)
  run('up+use', 2)
  run('down', 200, () => !h.turned)
  assert.ok(!h.turned && pail.turned)
})

test('Carried through the falls an empty bucket is full, and is turned over with her', () => {
  const { h, w, run, thing } = at(105, 13)
  const pail = thing('bucket-floor')
  Object.assign(pail, { x: h.x, y: h.y, full: false, pose: 0 })
  run('', 5)
  run('use', 2)
  assert.equal(w.carried === pail, true)
  run('left', 100, () => h.turned)
  run('', 10)
  assert.ok(h.turned && pail.turned && pail.full, where(h))
})

// ---- 5.1 the pillar

test('5.1 The frog goes through the pond and back, and at once if she says something', () => {
  const { h, run, thing } = at(24, 9, { turned: true })
  const frog = thing('frog')
  assert.ok(!frog.turned && Math.abs((frog.y - top) / 16 - 5) < 0.1)
  assert.ok(run('', 120 * 6, () => frog.turned))
  assert.ok(run('', 240, () => frog.going < 0))
  assert.ok(frog.turned && Math.abs((frog.y - 8 - top) / 16 - 9) < 0.1, 'it sits under the ground')
  run('right', 60)
  run('right', 200, () => h.swimming)
  run('right+jump', 60)
  run('', 40)
  run('left', 300, () => h.x < frog.x + 8)
  run('', 20)
  frog.clock = 6
  run('use', 2)
  assert.ok(
    run('', 120, () => frog.going >= 0),
    'it answers: ' + where(h),
  )
})

test('5.1 Whoever dives past the ducks sends both through, and they do not meet', () => {
  const { h, run, thing } = at(28, 4)
  const pair = thing('ducks')
  run('', 60)
  assert.ok(h.swimming)
  run('down', 200, () => h.turned)
  assert.ok(run('', 200, () => pair.flipped))
  run('down', 300, () => !h.turned)
  assert.ok(run('', 200, () => !pair.flipped))
})

test('5.1 From the Plughole round the pillar into the wood', () => {
  const { h, run } = at(34, 9, { turned: true })
  run('right', 120)
  assert.ok(col(h) < 36, 'the pillar is shut: ' + where(h))
  run('left', 200, () => h.swimming)
  run('down', 300, () => !h.turned && !h.through)
  run('right+jump', 60)
  run('right', 600, () => h.swimming)
  assert.ok(col(h) > 47, where(h))
  run('right+down', 90)
  run('right+jump', 80)
  run('', 40)
  assert.ok(h.turned && h.ground && col(h) > 53, where(h))
})

// ---- 5.2 the keystone

/** The keystone trusts her and stands behind her in the cave. */
function befriended(more = {}) {
  const game = at(43, 4.9, more)
  const stone = game.thing('underside-1')
  assert.ok(
    game.run('down', 120 * 40, () => stone.mode === 'follow'),
    'it came',
  )
  game.run('', 30)
  return { ...game, stone }
}
const throughB = ({ h, run }) => {
  run('right', 400, () => h.swimming)
  run('right+down', 200, () => h.turned)
  run('left', 100)
  run('left+jump', 60)
}

test('5.2 It trembles over its place and does not go in through the ground', () => {
  const { stone, run, w, thing } = befriended()
  assert.ok(Math.hypot(stone.homeX - thing('hole-underside-1').x, 96) < 104, 'near enough for any other')
  run('left', 30)
  run('', 400)
  assert.equal(stone.mode, 'follow')
  assert.ok(!w.found.has('home:underside-1') && w.found.has('square:underside-1'))
})

test('5.2 Through the pond it is turned over, leaps into the jamb, and the arch stands open for good', () => {
  const game = befriended()
  const { h, run, w, stone, thing } = game
  throughB(game)
  assert.ok(h.turned, where(h))
  assert.ok(
    run('left', 500, () => stone.mode === 'home'),
    stone.mode + ' ' + where(h),
  )
  const gate = thing('arch')
  run('', 40)
  run('left', 60)
  assert.ok(col(h) > 38.4, 'not yet: ' + where(h))
  assert.ok(run('', 400, () => w.kept(gate)))
  run('left', 200)
  assert.ok(h.turned && col(h) < 35, 'into the Plughole: ' + where(h))
  const later = again(game, 41, 9, { turned: true })
  later.run('left', 200)
  assert.ok(col(later.h) < 35, 'and after loading: ' + where(later.h))
})

test('5.2 Carried and let go in the wrong places it is never lost', () => {
  const game = befriended()
  const { h, run, w, stone } = game
  run('', 60)
  run(stone.x < h.x ? 'left' : 'right', 4)
  run('', 10)
  run('use', 2)
  assert.equal(w.carried === stone, true)
  // Upright over the Mouth, into the sky.
  Object.assign(h, { x: left + 80 * 16, y: top + 60, ground: null })
  run('', 60)
  if (w.carried) run('use', 2)
  run('', 120 * 12)
  Object.assign(h, { x: left + 24 * 16, y: top + 43 * 16, vy: 0 })
  run('', 120 * 5)
  assert.ok(!w.carried)
  Object.assign(h, { x: left + 46 * 16, y: top + 5 * 16, vy: 0, turned: false })
  run('', 60)
  assert.ok(
    run('down', 120 * 60, () => stone.mode === 'follow'),
    stone.mode + ' ' + (stone.x - left) / 16,
  )
})

test('5.2 Saved on the way with it, she has it behind her and may go on', () => {
  const game = befriended()
  throughB(game)
  const later = again(game, 56, 11, { turned: true })
  const stone = [...later.w.company].find((one) => one.art === 'underside-1')
  assert.ok(stone, 'it is with her')
  later.run('', 60)
  assert.ok(later.h.turned)
  later.run('left', 200, () => later.h.swimming)
  later.run('left', 90)
  later.run('left+jump', 60)
  later.run('left', 400, () => later.w.found.has('home:underside-1'))
  assert.ok(later.w.found.has('home:underside-1'), where(later.h) + ' ' + stone.mode)
  later.run('', 400)
  later.run('left', 300)
  assert.ok(col(later.h) < 35, where(later.h))
})

// ---- 5.4 somebody at the door

const porch = (more) => at(26, 18, { turned: true, ...more })
const ringing = (game, wait = 200) => {
  game.run('use', 2)
  game.run('', wait)
}

test('5.4 Three rings, and both fall through the door past each other', () => {
  const game = porch()
  const { h, w, land, run, thing } = game
  assert.ok(h.turned && h.ground, where(h))
  const man = thing('ren')
  ringing(game, 60)
  assert.equal(land.state.rings, 1)
  assert.match(w.line.text, /Somebody at the door/)
  // He comes to his rug.
  run('', 120 * 9)
  assert.ok(Math.abs(col(man) - 27) < 1.5, 'on the rug: ' + col(man))
  ringing(game)
  assert.equal(land.state.rings, 2)
  assert.ok(!w.on(land, 'door'))
  ringing(game, 4)
  assert.ok(w.on(land, 'door') && h.ride, 'open')
  run('', 110)
  assert.match(w.line.text, /Evening/)
  assert.equal(land.state.ren, 'falls')
  assert.ok(Math.abs(row(h) - 14.4) < 0.5, 'she waits in the middle of the door: ' + where(h))
  run('', 400)
  assert.equal(land.state.ren, 'swing')
  assert.ok(!h.ride && h.turned && h.ground && row(h) < 9.2, 'on her ground over it: ' + where(h))
})

test('5.4 He stands in the Swing for a minute at least, and lives at the fire once nobody looks', () => {
  const game = porch()
  const { h, w, land, run, thing } = game
  ringing(game, 120 * 9)
  ringing(game)
  ringing(game, 500)
  assert.equal(land.state.ren, 'swing')
  // She goes down to him through his own door.
  Object.assign(h, { turned: false, x: left + 16 * 28, y: top + 16 * 33, vy: 0, ground: null })
  run('', 30)
  run('use', 2)
  assert.match(w.line?.text ?? '', /going past/)
  run('', 120 * 62)
  assert.equal(land.state.ren, 'swing', 'as long as she is there')
  Object.assign(h, { x: left + 16 * 110, y: top + 16 * 14, vy: 0 })
  run('', 60)
  assert.ok(!land.state.ren)
  Object.assign(h, { x: left + 16 * 25, y: top + 16 * 43, vy: 0 })
  run('', 60)
  const man = thing('ren')
  assert.ok(!man.away && Math.abs(row(man) - 43) < 0.1, where(man))
  assert.ok(thing('bucket-ren').full, 'and his third bucket stands beside it')
})

test('5.4 Rung too fast, too seldom, from beside the leaf, and left in the middle', () => {
  const hasty = porch()
  for (let n = 0; n < 6; n++) ringing(hasty, 8)
  assert.ok(!hasty.w.on(hasty.land, 'door'), 'he has to come first')
  const { land, run, w } = hasty
  run('', 120 * 50)
  assert.equal(land.state.rings, 0, 'he has stopped waiting')
  ringing(hasty, 120 * 9)
  ringing(hasty)
  // She goes to the edge and does not fall with the leaf.
  run('right', 200, () => col(hasty.h) > 28.35)
  run('', 20)
  ringing(hasty, 4)
  assert.ok(w.on(land, 'door') && !hasty.h.ride, where(hasty.h))
  run('', 400)
  assert.equal(land.state.ren, 'swing')
  assert.ok(row(hasty.h) > 17 && hasty.h.turned, where(hasty.h))
  run('left', 120)
  run('', 120)
  assert.ok(row(hasty.h) < 14, 'through the open door: ' + where(hasty.h))
})

test('5.4 Saved after the first ring nothing has happened, and after the door he is at the fire', () => {
  const game = porch()
  ringing(game, 100)
  const later = again(game, 26, 18, { turned: true })
  assert.ok(!later.land.state.rings && !later.w.on(later.land, 'door'))
  ringing(later, 120 * 9)
  ringing(later)
  ringing(later, 40)
  const last = again(later, 27, 43)
  last.run('', 60)
  const man = last.thing('ren')
  assert.ok(!man.away && Math.abs(row(man) - 43) < 0.1)
  last.run('use', 2)
  assert.match(last.w.line?.text ?? '', /Found it|helmet/i)
})

test('5.4 His letter is taken on the shelf and by the fire', () => {
  for (const [place, open] of [
    [[33, 14], false],
    [[27, 43], true],
  ]) {
    const { w, land, run, thing, h } = at(...place, { found: ['letter:ren'] })
    if (open) w.set(land, 'door', true, true)
    run('', 60)
    const man = thing('ren')
    const way = () => (man.x < h.x ? 'left' : 'right')
    for (let n = 0; n < 60 && !w.found.has('sent:ren'); n++) {
      if (Math.abs(man.x - h.x) > 24) run(way(), 20)
      run('', 5)
      run('use', 2)
      run('', 60)
    }
    assert.ok(w.found.has('sent:ren'), String(place))
  }
})

// ---- 5.3 the moon's belly

test('5.3 From the reef into the belly, out beside the rim, and up onto the ceiling', () => {
  const { h, run } = at(69, 52)
  run('', 30)
  assert.ok(h.ground && !h.turned, where(h))
  run('jump', 60)
  run('', 60)
  assert.ok(h.turned && h.swimming, where(h))
  run('right', 200, () => col(h) > 78)
  run('right', 20)
  run('', 400)
  assert.ok(h.turned && h.ground && row(h) < 12, where(h))
})

test('5.3 Out at its top she only falls back in, and out at the left she can try again', () => {
  const { h, run } = at(69, 52)
  run('', 30)
  run('jump', 60)
  run('', 60)
  // Up is down for her now: Down takes her through its middle and out at the top.
  run('down', 200, () => !h.turned)
  run('', 60)
  run('jump', 40)
  assert.ok(!h.turned && row(h) < 40, where(h))
  run('', 200)
  assert.ok(h.swimming, 'back in the moon: ' + where(h))
  run('left', 300)
  run('', 300)
  assert.ok(h.ground || h.swimming, where(h))
})

test('5.3 The fish go where she has to go, also when the moon has gone up', () => {
  const { w, land, run, thing } = at(75, 52)
  run('', 20)
  const fish = thing('moonfish')
  assert.ok(Math.abs(row(fish) - 43.5) < 0.2)
  land.state.hoist = 1
  thing('basket').goal = 1
  run('', 1)
  assert.ok(row(fish) < 16, where(fish))
  assert.ok(w.awake.includes(fish))
})

// ---- 5.5 as deep as you fell

test('5.5 The duck falls from the hatch, flies eight squares below, and comes back', () => {
  const { run, thing } = at(114, 14)
  const duck = thing('highdiver')
  assert.ok(
    run('', 120 * 14, () => duck.stage === 0),
    'it steps off',
  )
  assert.ok(
    run('', 240, () => duck.stage === 3),
    'it is out below',
  )
  assert.ok(Math.abs(row(duck) - 40) < 0.2 && duck.turned, where(duck))
  assert.ok(run('', 600, () => duck.stage < 0))
  assert.equal(row(duck), 14)
})

test('5.5 Letting go of right, or swimming up on the way, ends in the lake and not on the sand', () => {
  for (const [keys, then] of [
    ['', ''],
    ['jump', 'right'],
  ]) {
    const { h, run } = at(110, 14)
    run('', 30)
    run('down', 60, () => h.swimming)
    run(keys, 20)
    run(then, 300)
    assert.ok(row(h) < 37.5, where(h))
  }
})

test('5.5 From below, out of a hole in the ceiling or off the shore, she is never kept there', () => {
  const { h, run } = at(116, 24)
  run('', 20)
  // Straight off the shore, through and out at the other side: down there she hangs at the skin.
  run('left+jump', 50)
  run('down', 200, () => h.turned)
  assert.ok(h.turned, where(h))
  run('', 60)
  // The ramp in the west leads out on the lower shore.
  run('left', 120 * 6, () => h.ground && col(h) < 92)
  assert.ok(h.turned && h.ground && col(h) < 92, where(h))
})

// ---- 5.6 the dry way through

test('5.6 With the screen up the falls are a doorway, and she comes into the garden the right way round', () => {
  const { h, w, run, thing } = at(92, 9, { turned: true, gear: ['handheld'] })
  run('', 30)
  assert.ok(h.turned && h.ground, where(h))
  run('right+use', 120 * 8, () => col(h) > 104)
  assert.ok(h.turned && col(h) > 104, where(h))
  run('right', 200, () => col(h) > 108)
  run('', 120)
  assert.ok(h.turned && row(h) < 3, 'in the garden: ' + where(h))
  run('left', 40, () => Math.abs(h.x - thing('slate3').x) < 8)
  run('', 20)
  assert.match(w.target(h)?.label ?? '', /Read/)
  run('right', 200)
  assert.ok(h.turned && h.ground, where(h))
  // And out: over the planter and through the hole again.
  run('left', 300)
  run('left+jump', 60)
})

test('5.6 Without it the falls turn her over, and the hole is over her head', () => {
  const { h, run } = at(92, 9, { turned: true })
  run('', 30)
  run('right', 600, () => col(h) > 108)
  run('', 60)
  assert.ok(!h.turned && row(h) > 13, where(h))
  run('jump', 60)
  run('', 60)
  assert.ok(row(h) > 13, where(h))
})

test('5.6 A bucket under the hole does it as well', () => {
  const { h, w, run, thing } = at(106, 14)
  run('', 20)
  const pail = thing('bucket-floor')
  Object.assign(pail, { x: h.x, y: h.y })
  w.gear.tools.carry.lift(pail)
  run('right', 200, () => col(h) > 108)
  run('', 20)
  run('up+use', 2)
  run('down', 200, () => h.turned)
  assert.ok(h.turned, where(h))
  run('', 200)
  assert.ok(h.turned && row(h) < 4, 'in the garden: ' + where(h))
})

// ---- what Ren has written

test('His three slates can be read where she stands on her head, and are in her book then', () => {
  for (const [c, r, name] of [
    [8, 10, 'slate1'],
    [31, 18, 'slate2'],
    [108, 1, 'slate3'],
  ]) {
    const { w, h, run, thing } = at(c, r, { turned: true })
    run('', 60)
    const it = thing(name)
    assert.ok(Math.abs(h.x - it.x) < 12, name + ' ' + where(h) + ' ' + where(it))
    const { label, it: best } = w.target(h) ?? {}
    assert.equal(best?.name + ' ' + label, name + ' Read')
    run('use', 2)
    assert.ok(w.found.has('page:underside-' + name), name)
  }
})

test('Ren has noticed that a wall of the bath house went home', () => {
  const { w, run, thing } = at(28, 43, {
    found: ['on:underside/door', 'on:underside/moon', 'on:road/home-underside'],
  })
  const man = thing('ren')
  w.hero.dir = -1
  const said = new Set()
  for (let n = 0; n < 40 && ![...said].some((text) => text.startsWith("They've taken the wall")); n++) {
    if (w.target(w.hero)?.it === man) run('use', 2)
    run('', 60)
    if (w.line) said.add(w.line.text)
  }
  assert.ok(
    [...said].some((text) => text.startsWith("They've taken the wall")),
    [...said].join(' | '),
  )
})

// ---- the way up

test('Whoever falls into the well floats there, and only a held Down takes her up to the works', async () => {
  const game = at(19, 3)
  const { h, w, run } = game
  const hall = '#' + '.'.repeat(38) + '#'
  const shaft = '#'.repeat(16) + '.'.repeat(6) + '#'.repeat(18)
  const map = Array.from({ length: 20 }, (_, r) => (r > 1 && r < 19 ? hall : shaft)).join('\n')
  w.raise({ id: 'waterworks', at: [left, top - 640], look, rooms: [{ at: [0, 0], map }], things: [] })
  const lived = async (keys, ticks) => {
    for (let n = 0; n < ticks && !h.ride; n++) {
      run(keys)
      // Its pictures come between two steps.
      if (n % 40 === 0) await new Promise((next) => setTimeout(next, 5))
    }
  }
  await lived('', 400)
  assert.ok(!h.ride && h.swimming && !h.turned, 'she floats: ' + where(h))
  assert.ok(w.lands.get('waterworks').sheet)
  await lived('down', 60)
  assert.ok(h.ride, 'and is taken up')
  run('', 120 * 5)
  assert.ok(!h.ride && h.y < top - 300, where(h))
})
