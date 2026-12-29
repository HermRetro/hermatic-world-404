import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as routes from '../../src/explore/routes.js'
import * as traversal from '../../src/explore/traversal.js'
import { wander, step, returnToPath, saveWalk, prompt } from '../../src/explore/walk.js'
import { memories } from '../../src/explore/wilds/cuts.js'
import { insideWater, waterHeight } from '../../src/explore/wilds/under.js'
import { checkpoint, restore } from '../../tools/atlas/walk-state.mjs'

const { districts } = routes
const passages = new Map([...districts.values()].flatMap((s) => s.passages.map((c) => [c.id, c])))
function start(s, x, w = s.floor, finds = []) {
  let data = JSON.stringify({ id: s.id, x: x - s.left, trail: w.trail, foot: w.id, finds })
  return wander({
    getItem: () => data,
    setItem: (_, v) => {
      data = v
    },
  })
}
function repeat(g, n, input = {}) {
  for (let i = 0; i < n; i++) step(g, input)
}
function record(g) {
  const json = JSON.stringify(checkpoint(routes, g, {}))
  return restore(routes, JSON.parse(json), traversal)
}
function reload(g) {
  saveWalk(g)
  const next = wander(g.storage)
  assert.equal(next.hero.ground?.id, g.hero.ground.id)
  assert.equal(next.site.id, g.site.id)
  assert.equal(next.trail, g.trail)
  assert.deepEqual(next.finds, g.finds)
  return next
}
function traverse(g, x) {
  const right = x > g.hero.x
  const c = passages.get(g.under)
  for (let i = 0; i < 5100 && (x - g.hero.x) * (right ? 1 : -1) > 4; i++) {
    const down = c.pool && g.hero.x >= c.pool.from - 38 && g.hero.x <= c.pool.to + 38
    step(g, { right, left: !right, down })
  }
  repeat(g, 22)
  assert.ok(Math.abs(g.hero.x - x) < 12, c.name + ' at ' + (g.hero.x - c.start))
}

for (const [id, c] of passages)
  test(c.name + ' can be crossed and left through every shaft in both directions', () => {
    for (const reduced of [false, true])
      for (const dir of [1, -1])
        for (const [i, p] of c.mouths.entries()) {
          const q = c.mouths.at((i + dir) % c.mouths.length)
          let g = start(
            p.site,
            p.x,
            p.ground,
            memories.filter((k) => k !== 'empty-tide'),
          )
          g.reduced = reduced
          assert.equal(prompt(g)?.name, c.name)
          step(g, { drop: true })
          repeat(g, 62)
          assert.ok(g.shaft)
          assert.equal(g.hero.x, p.x)
          const rewind = record(g)
          repeat(g, 512)
          repeat(rewind, 512)
          assert.equal(rewind.hero.y, g.hero.y)
          assert.equal(g.under, id)
          assert.ok(g.hero.ground?.cut === c)
          g = reload(g)
          g.reduced = reduced
          traverse(g, q.x)
          assert.equal(prompt(g)?.key, 'W')
          step(g, { upTap: true })
          repeat(g, 680)
          assert.equal(g.under, null)
          assert.ok(g.hero.ground === q.ground)
          assert.equal(g.hero.x, q.x)
          assert.ok(reload(g).hero.ground === q.ground)
        }
  })

test('The three lost addresses require distinct observations and survive reload in any order', () => {
  const door = passages.get('zero').mouths[0]
  for (const order of [
    ['hush', 'margin', 'choir'],
    ['margin', 'choir', 'hush'],
    ['choir', 'hush', 'margin'],
  ]) {
    let finds = ['bell', 'prism']
    for (const id of order) {
      const denied = start(door.site, door.x, door.ground, finds)
      step(denied, { drop: true })
      assert.equal(denied.under, null)
      const c = passages.get(id)
      const p = c.mouths[id === 'hush' ? 1 : 0]
      const g = start(p.site, p.x, p.ground, finds)
      step(g, { slot: id === 'choir' ? 2 : 1 })
      assert.notEqual(prompt(g)?.name, c.name)
      step(g, { slot: id === 'choir' ? 1 : 2 })
      assert.equal(prompt(g)?.name, c.name)
      step(g, { drop: true })
      repeat(g, 515)
      assert.ok(!g.finds.has('seal-' + id))
      traverse(g, c.start + c.mark - 7)
      if (id !== 'hush') {
        assert.ok(!g.finds.has('seal-' + id))
        step(g, { slot: id === 'margin' ? 2 : 1 })
      }
      assert.ok(g.finds.has('seal-' + id))
      finds = [...reload(g).finds]
    }
    const g = start(door.site, door.x, door.ground, finds)
    assert.ok(g.finds.has('zero'))
    step(g, { drop: true })
    repeat(g, 510)
    assert.equal(g.under, 'zero')
  }
})

test('At the knoll a passing traveller leaves no trace. Waiting opens both banks and a kite current', () => {
  const s = districts.get('marsh')
  const g = start(s, s.left + 675, s.floor, ['kite'])
  repeat(g, 139)
  assert.ok(!g.finds.has('bird'))
  repeat(g, 83)
  assert.ok(g.finds.has('bird'))
  assert.equal(prompt(g)?.name, 'The Long Footprint')
  const gust = start(s, s.left + 769, s.floor, [...reload(g).finds])
  step(gust, { slot: 3 })
  repeat(gust, 222, { holdTool: true })
  repeat(gust, 100, { right: true })
  assert.equal(gust.trail, 'Wingspan')
})

test('Swimming, diving around the breakwater and releasing the tide restore a dry street', () => {
  const c = passages.get('tide')
  const p = c.mouths[0]
  for (const reduced of [false, true]) {
    const g = start(p.site, p.x, p.ground, ['bell'])
    g.reduced = reduced
    step(g, { drop: true })
    repeat(g, 380)
    repeat(g, 350, { right: true })
    assert.ok(insideWater(g))
    returnToPath(g)
    assert.equal(g.hero.x, p.x)
    traverse(g, c.start + 822)
    step(g, { slot: 1 })
    assert.ok(g.finds.has('empty-tide'))
    repeat(g, 385)
    const dry = reload(g)
    assert.ok(waterHeight(dry, c) > c.bed.bottom)
    traverse(dry, c.mouths[1].x)
    assert.equal(prompt(dry)?.key, 'W')
  }
})

test('High routes keep at least one body of headroom and each saves on its own contour', () => {
  for (const s of districts.values())
    for (const w of s.highways) {
      const x = (w.left + w.right) / 2
      const g = start(s, x, w, w.secret ? [w.secret] : [])
      assert.ok(g.hero.ground === w)
      assert.ok(reload(g).hero.ground === w)
      assert.ok(record(g).hero.ground === w)
      for (const a of [...s.path.geometry, ...s.highways]) {
        if (a === w || a.site !== s || a.below || a.left >= w.right || a.right <= w.left) continue
        for (let u = Math.max(w.left, a.left); u <= Math.min(w.right, a.right); u += 2) {
          const d = (a.surface?.(u) ?? a.top) - w.surface(u)
          assert.ok((a === s.floor || a.solid ? d : Math.abs(d)) >= 39, s.id + ' ' + w.id + ' at ' + u)
        }
      }
      if (w.secret) assert.ok(start(s, x, w).hero.ground !== w)
    }
})

test('A rope accepts a running jump from either bank. Steering, release and rewind preserve momentum', () => {
  for (const s of districts.values())
    for (const p of s.ropes)
      for (const right of [true, false]) {
        const w = s.highways.find((v) => Math.abs((right ? v.right : v.left) - p.x) < 117)
        const other = s.highways.find((v) => Math.abs((right ? v.left : v.right) - p.x) < 117)
        const g = start(s, right ? w.right - 32 : w.left + 32, w, p.needs ? [p.needs] : [])
        const move = { right, left: !right }
        repeat(g, 12, move)
        step(g, { ...move, jump: true, held: true })
        for (let i = 0; i < 99 && !g.swing; i++) step(g, { ...move, held: true, up: true })
        assert.ok(g.swing, s.id)
        for (const copy of [g, record(g)]) {
          repeat(copy, 29, { ...move, up: true })
          step(copy, { ...move, jump: true, up: true })
          for (let i = 0; i < 170 && !copy.hero.ground; i++) {
            const before = right ? copy.hero.x < other.left + 30 : copy.hero.x > other.right - 30
            step(copy, before ? move : {})
          }
          assert.equal(copy.hero.ground?.id, other.id, s.id)
        }
      }
})

test('Springing out of a paper fold reaches a higher fold, and a drop comes back to the street', () => {
  const s = districts.get('unfinished')
  const w = s.highways.find((w) => w.id === 'ridge-5583')
  const g = start(s, s.left + 5650, w, ['ink-bridge'])
  step(g, { up: true, jump: true, right: true })
  const restored = record(g)
  for (const game of [g, restored]) {
    repeat(game, 89, { right: true, up: true })
    repeat(game, 50)
    assert.equal(game.hero.ground?.id, 'ridge-5730')
    step(game, { drop: true })
    repeat(game, 170)
    assert.ok(game.hero.ground === s.floor)
  }
})
test('The station clock can be reached in inverted gravity and dropped from one roof at a time', () => {
  const s = districts.get('underside'),
    { deck, square } = s.ceiling
  const g = start(s, s.left + 1501, deck, [s.town.gate])
  for (const w of square) {
    const x = (w.left + w.right) / 2
    for (let i = 0; i < 132; i++) {
      const dx = x - g.hero.x
      step(g, { jump: !i, held: true, left: dx < -4, right: dx > 4 })
      if (g.hero.ground) break
    }
    assert.equal(g.hero.ground?.id, w.id)
    repeat(g, 12)
    reload(g)
  }
  step(g, { drop: true })
  repeat(g, 170)
  assert.ok(g.hero.ground === deck)
})

test('A prism lights the projection and an older save can resume an unguarded tree branch', () => {
  const s = districts.get('frames')
  const g = start(s, s.left + 2586, s.floor, ['prism'])
  step(g, { slot: 2 })
  assert.ok(g.finds.has('splice'))
  step(g, { jump: true, held: true })
  repeat(g, 120, { held: true })
  assert.equal(g.trail, 'The Lost Exposure')
  const old = wander({
    getItem: () =>
      JSON.stringify({ id: 'whispering-pines', trail: 'Fox Track', foot: 'ridge-1357', x: 1520 }),
  })
  assert.equal(old.trail, 'Fox Track')
})

// One continuous playthrough. No checkpoint restores and no assistance
// from the kite. This catches a single impossible gap on a long route.
test('Pine Crown to the lakeside treeline without touching the forest floor', () => {
  const s = districts.get('whispering-pines')
  const surfaces = [...s.highways, ...s.path.geometry.filter((w) => w.site === s && w.trail)]
  const crown = s.walks.find((w) => w.trail === 'Pine Crown')
  const route = [
    889, 1082, 1357, 1744, 2028, 2194, 2450, 2556, 2811, 3007, 3157, 3428, 3577, 3831, 4013, 4188, 4537,
    4693, 4859, 5051, 5231, 5409, 5602, 5750, 6021, 6274, 6462, 6840, 7086, 7286, 7444, 7746, 7998, 8220,
    8402, 8697, 8846, 8980, 9292, 9486,
  ]
  for (const reduced of [false, true]) {
    const g = start(s, s.left + 733, crown, [s.town.gate])
    g.reduced = reduced
    const h = g.hero
    for (const x of route) {
      const w = h.ground
      const goal = surfaces.find((w) => w.left === s.left + x)
      for (let i = 0; i < 470 && w.right - h.x > 13; i++) step(g, { right: true })
      const target = goal.left + Math.min(39, (goal.right - goal.left) / 2)
      let hanging = 0
      for (let i = 0; i < 310; i++) {
        step(g, {
          right: h.x < target - 4,
          jump: !i || (!!g.swing && hanging === 32),
          held: true,
          up: !!w.spring || x === 1744,
        })
        if (g.swing) hanging++
        if (h.ground) break
      }
      repeat(g, 9)
      assert.equal(h.ground?.id, goal.id, 'From ' + w.id + ' to ' + goal.id)
    }
  }
})

test('The bell on the station roof answers from the roof alone and the street remembers', () => {
  const c = passages.get('zero')
  const p = c.mouths[0]
  const g = start(p.site, p.x, p.ground, ['zero', 'bell'])
  step(g, { drop: true })
  repeat(g, 470)
  step(g, { slot: 1 })
  assert.ok(!g.finds.has('homecoming'))
  const h = g.hero
  for (const [from, to] of [
    [86, 228],
    [265, 412],
    [432, 548],
    [558, 700],
  ]) {
    for (let i = 0; i < 100 && h.x < c.start + from; i++) step(g, { right: true })
    for (let i = 0; i < 148; i++) {
      step(g, { right: h.x < c.start + to - 4, jump: !i, held: true })
      if (h.ground) break
    }
    repeat(g, 12)
    assert.ok(h.ground?.index > 0, 'from ' + from + ' to ' + to)
  }
  assert.equal(h.ground.index, 4)
  step(g, { slot: 1 })
  assert.ok(reload(g).finds.has('homecoming'))
})

test('All entrances respond at street scale on approach from either side without prior passage access', () => {
  for (const c of passages.values())
    for (const p of c.mouths)
      for (const dir of [-1, 1]) {
        const finds = ['bell', 'prism', 'kite']
        if (p.lock === 'zero') finds.push('zero')
        if (p.lock === 'bird' && p.site.id !== 'marsh') finds.push('bird')
        const g = start(p.site, p.x - dir * 20, p.ground, finds)
        repeat(g, 8, { left: dir < 0, right: dir > 0 })
        repeat(g, p.lock === 'ink' ? 536 : p.lock === 'bird' ? 225 : 20)
        if (p.lock === 'bell') step(g, { slot: 1 })
        if (p.lock === 'prism' || p.lock === 'house') step(g, { slot: 2 })
        assert.equal(prompt(g)?.name, c.name, p.site.id + ' direction ' + dir)
        step(g, { drop: true })
        assert.equal(g.under, c.id)
        assert.ok(wander(g.storage).hero.ground === p.ground)
        returnToPath(g)
        assert.ok(g.hero.ground === p.ground)
      }
})

test('A boot overhanging a flooded lintel still has the same foothold on reload', () => {
  for (const c of passages.values()) {
    const w = c.baffle
    if (!w) continue
    for (const right of [true, false]) {
      const g = start(w.site, right ? w.right - 4 : w.left + 4, w, ['imprint-' + c.id])
      repeat(g, 6, { right, left: !right })
      assert.ok(right ? g.hero.x > w.right : g.hero.x < w.left)
      assert.ok(g.hero.ground === w)
      assert.ok(reload(g).hero.ground === w)
    }
  }
})

test('Lantern Bloom admits a normal jump from Cinder Ridge and from the eastern road', () => {
  const s = districts.get('ember')
  const ridge = s.walks.find((w) => w.trail === 'Cinder Ridge')
  for (const [w, x, target] of [
    [ridge, 854, 'ridge-928'],
    [s.floor, 1838, 'ridge-1820'],
  ]) {
    const g = start(s, s.left + x, w, ['imprint-orchard'])
    for (let i = 0; i < 150; i++) step(g, { right: w === ridge && i < 65, jump: i === 0, held: true })
    assert.equal(g.hero.ground?.id, target)
    reload(g)
  }
})

test('A startled fox runs on to the far tip and looks back, even when the walker retreats', () => {
  const s = districts.get('whispering-pines')
  const w = s.foxBranch
  for (const right of [true, false]) {
    const g = start(s, right ? w.left + 45 : w.right - 45, w)
    step(g, {})
    assert.ok(g.fox.running)
    repeat(g, 15, { left: right, right: !right })
    repeat(g, 110)
    assert.equal(g.fox.offset, right ? w.right - w.left - 24 : 24)
    assert.equal(g.fox.dir, right ? -1 : 1)
    assert.ok(!g.fox.running)
  }
})

test('The neighbour above the stoops remembers the missing house and the return of its residents', () => {
  const s = districts.get('silent')
  const r = s.locals.find((r) => r.ground.trail === 'Tenement Stoops')
  for (const [finds, hint] of [
    [[], /washing/],
    [['prism'], /glass/],
    [['house', 'prism'], /train/],
    [['house', 'prism', 'homecoming'], /socks/],
  ]) {
    const g = start(s, r.start, r.ground, finds)
    g.reduced = true
    assert.equal(step(g, { use: true }), 'talk')
    assert.match(g.speech.text, hint)
    const next = reload(g)
    next.reduced = true
    assert.equal(step(next, { use: true }), 'talk')
    assert.equal(next.speech.text, g.speech.text)
  }
})

test('A walking neighbour who stops beside a waiting traveller is within speaking distance', () => {
  const s = districts.get('silent')
  const r = s.locals.find((r) => r.ground.trail === 'Tenement Stoops')
  const g = start(s, r.start, r.ground, ['prism'])
  assert.notEqual(prompt(g)?.name, 'Talk')
  repeat(g, 960)
  assert.equal(prompt(g)?.name, 'Talk')
  assert.equal(step(g, { use: true }), 'talk')
  assert.match(g.speech.text, /glass/)
})
