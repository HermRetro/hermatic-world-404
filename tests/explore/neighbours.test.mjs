import assert from 'node:assert/strict'
import { test } from 'node:test'
import { slow } from '../helpers/slow.mjs'
import { brush, ink } from '../../src/art/brush.js'
import { blinks } from '../../src/lands/kit/parts/creatures/being.js'
import { sewn, shouldersOf } from '../../src/lands/kit/parts/folk/clothes.js'
import { shape } from '../../src/lands/kit/parts/folk/poses.js'
import { folk } from '../../src/lands/kit/parts/folk/folk.js'
import { reply } from '../../src/explore/life/greetings.js'
import { districts } from '../../src/explore/routes.js'
import { animals, neighbour } from '../../src/explore/life/people.js'
import { population, behaviour } from '../../src/explore/life/wildlife.js'
import { stopAt, roadPerson, act, offer, tickLife, giveRoom } from '../../src/explore/life/actions.js'
import { keeperAt } from '../../src/explore/life/household.js'
import { dwellings } from '../../src/explore/life/places.js'
import { shopkeeper } from '../../src/explore/life/shopkeepers.js'
import { paint } from '../../src/explore/life/craft.js'
import { palette } from '../../src/explore/scenery/palettes.js'
import { pastimes } from '../../src/explore/life/pastimes.js'

function visit(site, x = site.left - 600) {
  const hero = { x, y: site.floor.surface(x), ground: site.floor, vx: 0, dir: 1 }
  return { site, hero, time: 0, night: false, finds: new Set(), foundAt: {} }
}

test('Every ground patrol travels inside its banks and a repeated paint cannot take a step', () => {
  for (const s of districts.values()) {
    const g = visit(s)
    for (const a of population(s)) {
      const label = s.id + ' ' + a.kind + ' ' + a.home
      let x = a.home,
        moved = false
      for (let frame = 0; frame < 900; frame++) {
        g.time = frame / 60
        const r = behaviour(g, s, a)
        assert.equal(behaviour(g, s, a), r, label)
        assert.ok(r.x >= a.left && r.x <= a.right && Math.abs(r.x - x) <= 3, label)
        if (x !== r.x) moved = true
        x = r.x
      }
      assert.equal(moved, a.kind !== 'owl', label)
    }
  }
})

function meet(kind, distance) {
  for (const s of districts.values()) {
    const a = population(s).find((a) => a.kind === kind)
    if (!a) continue
    const g = visit(s, a.home + distance)
    g.hero.y = s.floor.surface(a.home)
    const sample = () => behaviour(g, s, a)
    const advance = (frames) => {
      let pose
      for (let i = 0; i < frames; i++) {
        g.time += 1 / 60
        pose = sample()
      }
      return pose
    }
    return { a, g, advance, sample }
  }
  throw new Error('No home for ' + kind)
}

test('A runner flushes a hare. Turning back halfway through the leap cannot reverse it', () => {
  const quiet = meet('hare', 54)
  assert.equal(quiet.sample().flee, false)
  const { a, g, advance, sample } = meet('hare', 54)
  g.hero.vx = -130
  assert.equal(sample().flee, true)
  const first = advance(6)
  assert.ok(first.jump > 0)
  g.hero.x = a.home - 48
  const second = advance(4)
  assert.ok(second.jump > 0 && second.x < first.x)
  assert.equal(second.dir, first.dir)
})

test('Quiet visitors earn company. Bell flight ends back at the perch', () => {
  const dog = meet('dog', 55)
  dog.sample()
  const waiting = dog.advance(180)
  assert.equal(waiting.x, dog.g.hero.x - 32)
  assert.equal(waiting.moving, false)
  const { a, g, sample, advance } = meet('owl', 110)
  g.echo = { id: g.site.id, x: a.home, y: g.hero.y, at: 0 }
  assert.ok(sample().hearing)
  assert.equal(advance(45).flight, 1)
  assert.equal(advance(185).flight, 0)
  assert.equal(sample().x, a.home)
})

test('Reduced motion keeps each animal at home, even at a run', () => {
  for (const s of districts.values()) {
    const g = visit(s)
    g.reduced = true
    g.hero.vx = 130
    for (const a of population(s)) {
      g.hero.x = a.home + 7
      g.hero.y = s.floor.surface(a.home)
      for (const time of [0, 0.08, 0.26, 10]) {
        g.time = time
        const r = behaviour(g, s, a)
        assert.equal(r.x, a.home)
        assert.equal(r.flight + r.jump + r.gait, 0)
        assert.equal(r.moving, false)
      }
    }
  }
})

test('A worker pauses at their current stride to talk. Local help earns a personal reply', () => {
  const responses = new Set()
  let met = false
  for (const s of districts.values())
    for (const scene of stopAt(s)) {
      if (!scene[2]) continue
      const [at, , , use] = scene
      const g = visit(s)
      if (!use) {
        for (let i = 1; i <= 40; i++) {
          g.time = i / 4
          const before = roadPerson(g, s, scene)
          if (!before.walk) continue
          g.hero.x = before.x
          g.hero.y = before.y
          assert.equal(offer(g)?.person, scene[2])
          for (let n = 0; n < 60; n++) {
            g.time += 1 / 60
            tickLife(g, {}, 1 / 60)
          }
          const after = roadPerson(g, s, scene)
          assert.equal(after.x, before.x, s.id)
          assert.equal(after.walk, false)
          met = true
          break
        }
      }
      if (!['mend', 'plant', 'draw', 'mill', 'hoist'].includes(use)) continue
      g.hero.x = s.left + at
      const choice = offer(g)
      assert.equal(choice?.kind, use, s.id)
      act(g, choice)
      g.activity = null
      const visitAgain = offer(g)
      assert.equal(visitAgain.kind, 'talk')
      act(g, visitAgain)
      assert.ok(g.speech.text && !responses.has(g.speech.text), s.id)
      responses.add(g.speech.text)
    }
  assert.ok(met && responses.size)
})

test('A shared activity leaves room for the traveller on either side, even after a turn', () => {
  for (const site of districts.values()) {
    for (const scene of stopAt(site)) {
      if (!['feed', 'mend'].includes(scene[3])) continue
      const actor = roadPerson(visit(site), site, scene)
      for (const side of [-1, 1]) {
        const g = visit(site, actor.x + side * 10)
        const choice = offer(g)
        assert.equal(choice?.kind, scene[3])
        act(g, choice)
        g.time = 0.3
        g.hero.dir = -side
        const shift = giveRoom(g, actor.station, actor.x, 1)
        assert.equal(shift, -19 * side)
        if (choice.kind === 'feed') assert.equal(g.activity.dir, side)
        g.time = g.activity.until
        assert.equal(Math.abs(giveRoom(g, actor.station, actor.x, 1)), 0)
      }
    }
  }
})

test('Seated boots stay stubby at floor, bench and log height', (t) => {
  const page = slow()
  t.after(page.end)
  const b = brush(page.screen.getContext('2d'))
  const cloth = ['#312454', '#432165'],
    boot = ['#541230', '#6688aa']
  const parts = { body() {}, face() {}, legs: { cloth, boot }, sleeve: ['#345075', '#263a68'] }
  for (const reach of [0.72, 0.85, 1]) {
    function lower(pose) {
      const marks = []
      b.d = (color, x, y, w = 1, h = 1) => {
        if (cloth.includes(color) || boot.includes(color))
          marks.push([color, x, y + (pose.seat ?? 0), w, h])
      }
      shape(b, { n: 1, ...pose }, { ...parts, reach })
      return marks
    }
    const boots = lower({ act: 'idle' }).filter(([color]) => boot.includes(color))
    const standingToe = Math.max(...boots.map(([, x, , w]) => x + w))
    const seated = lower({ act: 'sit', seat: 12 })
    assert.deepEqual(lower({ act: 'doze', seat: 17 }), seated)
    assert.deepEqual(lower({ act: 'wave', seat: 21 }), seated)
    const toes = seated.filter(([color]) => color === boot[0])
    assert.equal(toes.length, 2)
    for (const [, x, y, w, h] of seated) {
      assert.ok(x + w <= standingToe + 2)
      assert.ok(y >= -5 && y + h <= 0)
    }
    for (const [, , y, , h] of lower({ act: 'sit', seat: 0 })) assert.ok(y + h <= 0 && h <= 4)
  }
})

test('Every cut has an unbroken outline where the coat and boots meet the seat', (t) => {
  const page = slow()
  t.after(page.end)
  const b = brush(page.screen.getContext('2d'))
  for (const cut of ['coat', 'jacket', 'apron', 'cardigan', 'small', 'stout', 'robe', 'dress']) {
    const body = sewn(cut, ['#dba', '#eee', '#321', '#987'])
    const hip = cut === 'small' ? -6 : cut === 'cardigan' ? -12 : -9
    // Choose the seat at the natural hip height so the brush needs no translation.
    const seat = -hip - 2
    const edge = new Map()
    b.d = (color, x, y, w = 1, h = 1) => {
      if (y + h <= -seat) return
      assert.equal(y + h, 1 - seat, cut)
      for (let i = x; i < x + w; i++) edge.set(i, color)
    }
    shape(
      b,
      { act: 'sit', seat },
      {
        body,
        hip,
        face() {},
        shoulders: shouldersOf(cut, cut === 'small' ? -11 : -17),
        sleeve: ['#dba', '#321'],
        reach: cut === 'small' ? 0.72 : 1,
      },
    )
    assert.ok(edge.has(2 - body.hem) && edge.has(3), cut)
    for (let x = Math.min(...edge.keys()); x <= Math.max(...edge.keys()); x++)
      assert.equal(edge.get(x), ink, cut)
  }
})

test('Wildlife can stand on the bank for its full patrol', () => {
  const span = {
    goat: 10,
    dog: 11,
    cat: 6,
    otter: 8,
    sheep: 8,
    frog: 6,
    mouse: 4,
    newt: 8,
    squirrel: 4,
    hare: 4,
    snail: 10,
    crab: 10,
    sandpiper: 4,
  }
  for (const s of districts.values()) {
    for (const a of population(s)) {
      const ground = (x) => Math.round(a.ground.surface(x))
      // The stag places each long leg independently. Bats and owls fly.
      const r = span[a.kind]
      if (!r) continue
      for (let x = a.left; x <= a.right; x++) {
        const heights = [ground(x - r), ground(x), ground(x + r)]
        assert.ok(Math.max(...heights) - Math.min(...heights) <= 5, s.id + ' ' + a.kind + ' at ' + x)
      }
    }
  }
})

test('Animals on either side of the map open their eyes between blinks', () => {
  for (const homeX of [-96, 96]) {
    let shut = 0
    for (let frame = 0; frame < 204; frame++) if (blinks({ homeX }, frame / 60)) shut++
    assert.ok(shut >= 7 && shut < 18)
  }
})

test('Short arms rest at the hips, counter the stride and keep their grip', (t) => {
  const page = slow()
  t.after(page.end)
  const ctx = page.screen.getContext('2d')
  // Track the light and shadow of the two hands independently of the clothing and props.
  const skin = { F: '#112233', f: '#223344', h: '#334455' }
  const parts = { body() {}, face() {}, chin: -16, sleeve: ['#123abc', '#234abc'], skin }
  function hands(act, pose = {}) {
    const b = brush(ctx)
    let near, far
    b.d = (color, x, y) => {
      if (color === skin.F) near ??= [x, y]
      if (color === skin.h) far ??= [x, y]
    }
    shape(b, { act, n: 1, ...pose }, parts)
    assert.ok(near, act)
    if (act !== 'lie') assert.ok(far, act)
    return { near, far }
  }
  const rest = hands('idle')
  assert.deepEqual(hands('idle', { job: 'reads' }), rest)
  for (const act of ['sit', 'doze', 'lie']) hands(act, { seat: 9 })
  for (const act of ['wave', 'lift', 'point', 'ask']) {
    const raised = hands(act)
    assert.ok(raised.far[1] < rest.far[1], act)
    assert.deepEqual(raised.near, rest.near)
  }
  const back = hands('walk', { step: 0 }),
    forward = hands('walk', { step: 2 })
  assert.ok(back.near[0] > rest.near[0] && forward.near[0] < rest.near[0])
  assert.ok(back.far[0] < rest.far[0] && forward.far[0] > rest.far[0])
  const load = hands('carry', { step: 0, holds: 'tray' })
  assert.deepEqual(load.near, hands('carry', { step: 2, holds: 'tray' }).near)
  assert.deepEqual(load.far, back.near)
  for (const job of ['drinks', 'stirs', 'polishes', 'waters'])
    assert.deepEqual(hands('work', { job }).far, rest.near, job)
  assert.notDeepEqual(hands('work', { job: 'reads' }).far, rest.near)
  hands('climb')
})

test('A raised hand stays behind the coat and beard throughout the greeting', (t) => {
  const page = slow()
  t.after(page.end)
  const b = brush(page.screen.getContext('2d'))
  const skin = { F: '#112233', f: '#223344', h: '#334455' }
  const layers = []
  const parts = {
    skin,
    sleeve: ['#123abc', '#234abc'],
    body: () => layers.push('coat'),
    over: () => layers.push('scarf'),
    face: () => layers.push('beard'),
  }
  b.d = (color) => {
    if (color === skin.h) layers.push('far')
    if (color === skin.F && !layers.includes('near')) layers.push('near')
  }
  for (const act of ['idle', 'walk', 'lift', 'wave', 'point', 'ask', 'carry', 'work']) {
    for (let n = 0; n < 4; n++) {
      layers.length = 0
      shape(b, { act, n, step: n, job: act === 'work' ? 'reads' : undefined }, parts)
      assert.deepEqual(layers, ['far', 'coat', 'scarf', 'near', 'beard'], act)
    }
  }
})

test('Custom work drawings stay separate from the walking and resting poses', (t) => {
  const page = slow()
  t.after(page.end)
  const ctx = page.screen.getContext('2d')
  const parts = { body() {}, face() {}, sleeve: ['#123abc', '#234abc'] }
  const gestures = []
  const actor = folk({ parts, draw: (b, p) => gestures.push(p.act) })
  for (const act of ['work', 'idle', 'walk', 'ask', 'idle']) actor.show(ctx, 0, 0, { act, n: 1 }, 1)
  assert.deepEqual(gestures, ['work'])
})

test('The greeting ends while the resident keeps speaking', () => {
  const speech = { began: 10 }
  for (const style of ['wave', 'point', 'ask']) {
    const pose = (time) => reply({ time, speech }, style)
    assert.equal(pose(10.05).act, 'lift')
    assert.equal(pose(10.25).act, style)
    assert.equal(pose(10.85).act, 'lift')
    for (const time of [11.1, 12.3]) {
      const frame = pose(time)
      assert.equal(frame.act, 'idle')
      assert.equal(frame.mouth, 1)
    }
    assert.equal(pose(11.6).mouth, 0)
    assert.equal(reply({ time: 10, speech, reduced: true }, style).act, 'idle')
  }
})

test('Day, night, greeting, foraging, feeding and both stops of every shop route can be drawn', (t) => {
  const page = slow()
  t.after(page.end)
  const ctx = page.screen.getContext('2d')
  const b = brush(ctx)
  for (const site of districts.values()) {
    const s = { ...site, population: population(site) }
    const g = visit(s)
    for (const time of [0, 0.14, 0.37, 1.8, 4.1, 6.25, 8.5, 11.9]) {
      g.time = time
      g.night = time > 6
      animals(b, g, s, time, s.left, s.right - s.left)
      for (const scene of stopAt(s)) neighbour(b, g, s, scene, time)
    }
    for (const scene of stopAt(s)) {
      if (!scene[2]) continue
      const at = s.left + scene[0]
      const visitor = visit(s, at)
      visitor.speech = { at, visitor: at, began: 0, until: 3.6 }
      neighbour(b, visitor, s, scene, 0)
      if (scene[3] !== 'feed') continue
      act(visitor, offer(visitor))
      for (const time of [0.54, 1.6, 2.5, 3.45]) {
        visitor.time = time
        pastimes(ctx, visitor, { x: 300, y: 170 }, 640, 320)
      }
    }
  }
  for (const p of dwellings) {
    const g = visit(p.site)
    const c = paint(palette(p.site, false))
    g.room = { place: p }
    const states = new Set()
    for (let i = 0; i < 80; i++) {
      g.time = g.room.workTime = i / 5
      const r = keeperAt(g, p)
      states.add(r.motion ? (r.returning ? 'back' : 'out') : r.away ? 'away' : 'home')
      shopkeeper(b, c, p, g, g.time)
    }
    assert.equal(states.size, 4, p.plan)
  }
  assert.ok(page.screen.drawn.length)
  assert.ok(!page.screen.calls.some((call) => /NaN|Infinity/.test(call)))
})
