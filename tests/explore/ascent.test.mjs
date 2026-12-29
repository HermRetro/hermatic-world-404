import assert from 'node:assert/strict'
import { test } from 'node:test'
import { heroSize } from '@hermretro/hermatic-engine/physics/collision'
import { ascents, districts } from '../../src/explore/routes.js'
import { wander, saveWalk, step, contact, prompt, returnToPath, rate } from '../../src/explore/walk.js'
import { controls } from '../../src/native/input.mjs'
import { climbInputs, walkInputs } from '../../tools/walk-world.mjs'

function start(stop, offset = 0, fields = {}) {
  let value = JSON.stringify({
    id: stop.site.id,
    x: stop.x - stop.site.left + offset,
    trail: stop.ground.trail,
    ...fields,
  })
  return wander({
    getItem: () => value,
    setItem: (_, v) => {
      value = v
    },
  })
}

function hold(g, input, n = rate) {
  for (let i = 0; i < n; i++) step(g, input)
}

function jump(g, keys = {}) {
  step(g, { ...keys, held: true, jump: true })
  for (let i = 0; i < rate && !g.hero.ground; i++) step(g, { ...keys, held: true })
  assert.ok(g.hero.ground)
}

test('Stepped paths never offer a parallel climb. Neither Up nor Use can take a traveller up a shaft', () => {
  for (const site of districts.values()) {
    for (const walk of site.walks) {
      if (walk.below || walk.inverted) continue
      const stops = site.stops.filter((s) => s.ground === walk || s.to.ground === walk)
      assert.ok(!stops.some((s) => ['vine', 'ladder', 'chain'].includes(s.kind)), walk.trail)
    }
  }
  for (const r of ascents) {
    assert.ok(!r.line)
    for (const offset of [-20, 0, 20]) {
      const g = start(r.bottom, offset)
      const y = g.hero.y
      assert.ok(contact(g) === r.bottom)
      assert.equal(prompt(g).key, 'Space')
      for (const input of [{ up: true, upTap: true }, { use: true }, { down: true, drop: true }]) {
        step(g, input)
        hold(g, { up: true })
        assert.ok(!g.climb && !g.trip)
        assert.equal(g.hero.y, y)
      }
      jump(g)
      assert.equal(g.hero.ground, r.ledges[0])
      assert.ok(g.climb === r)
      assert.ok(contact(g) === null)
      hold(g, { up: true, use: true, upTap: true })
      assert.equal(g.hero.ground, r.ledges[0])
    }
  }
})

test('Each vertical biome can be completed with ordinary jumps, stopping and resuming on every ledge', () => {
  for (const route of ascents) {
    let g = start(route.bottom)
    let index = 0
    for (const ledge of [...route.ledges, route.cap]) {
      const target = (ledge.left + ledge.right) / 2
      const go = () => {
        const dx = target - g.hero.x
        return { held: true, left: dx < -4, right: dx > 4 }
      }
      step(g, { ...go(), jump: true })
      for (let i = 0; i < rate && !g.hero.ground; i++) step(g, go())
      const desc = route.name + ' perch ' + index + ' at ' + (g.hero.x - route.bottom.x)
      if (ledge === route.cap) {
        assert.equal(g.site.id, route.top.site.id, desc)
        assert.ok(!g.climb, desc)
        assert.equal(g.hero.y, route.top.y)
        assert.deepEqual([...g.seen], [route.bottom.site.id, route.top.site.id])
        continue
      }
      assert.equal(g.hero.ground?.rest, index, desc)
      assert.equal(g.climb?.name, route.name, desc)
      if (ledge.wide) assert.equal(prompt(g).key, 'S')
      g = wander(g.storage)
      assert.ok(g.hero.ground === ledge, desc)
      assert.equal(g.hero.y, ledge.top)
      for (let i = 0; i < rate / 2 && Math.abs(target - g.hero.x) > 4; i++) step(g, go())
      hold(g, {}, 10)
      index++
    }
  }
})

test('The Jetstream replay lands at the predicted spots after short steering taps and the lookout detour', () => {
  const route = ascents.find((r) => r.kind === 'draft')
  const { actions, landings } = climbInputs(start(route.bottom), route, true, true)
  const g = start(route.bottom)
  const controller = controls()
  const buttons = (keys) => ({ left: !!(keys & 1), right: !!(keys & 2), jump: !!(keys & 4) })
  let previous = 0
  let next = 0
  assert.ok(landings.some((p) => p.ground === route.lookout))
  for (const { index, ground, x, y } of landings) {
    while (next <= index) {
      const { frames, keys } = actions[next++]
      const held = buttons(keys)
      for (let tick = 0; tick < frames * (rate / 60); tick++) {
        step(g, controller.read(held, buttons(keys & ~previous)))
        previous = keys
      }
    }
    assert.ok(g.hero.ground === ground, route.name + ' at ' + y)
    assert.equal(g.hero.x, x)
    assert.equal(g.hero.y, y)
  }
})

test('A drop releases only one platform. Intermediate landings, failed jumps and turning back are safe', () => {
  for (const r of ascents) {
    for (const x of [-92, 0, 92]) {
      let g = start(r.top, x)
      assert.equal(prompt(g).key, 'S')
      step(g, { up: true, upTap: true })
      step(g, { use: true })
      assert.ok(g.climb === null)
      step(g, { drop: true })
      assert.ok(g.climb === r)
      assert.ok(g.hero.ground === null)
      const again = wander(g.storage)
      assert.ok(again.hero.ground === r.top.ground)
      assert.equal(again.hero.x, r.top.x + x)
      hold(g, { down: true }, rate * 2)
      assert.ok(g.hero.ground === r.ledges.at(-1))
      jump(g, { left: x < 0, right: x > 0 })
      assert.ok(g.hero.ground === r.top.ground)
      g = start(r.top, x)
      let n = 0
      do {
        const from = g.hero.ground
        const y = g.climb ? g.hero.y : r.cap.top
        const next = r.perches
          .toSorted((a, b) => a.top - b.top)
          .find((s) => s.top > y && r.bottom.x + x >= s.left && r.bottom.x + x <= s.right)
        step(g, { drop: true })
        step(g, { use: true, upTap: true, up: true })
        assert.ok(g.hero.ground === null)
        hold(g, { down: true })
        assert.ok(g.hero.y > y && g.hero.y - y <= 265, r.name)
        assert.ok(g.hero.ground !== from)
        assert.ok(g.hero.ground === (next ?? r.bottom.ground), r.name + ' missed drop ' + y)
        returnToPath(g)
        g = wander(g.storage)
        assert.ok(g.hero.ground === (next ?? r.bottom.ground), r.name + ' missed drop ' + y)
        if (g.climb) assert.deepEqual([...g.seen], [r.top.site.id])
        assert.ok(++n <= r.perches.length + 1)
      } while (g.climb)
      assert.deepEqual([...g.seen], [r.top.site.id, r.bottom.site.id])
    }
  }
})

test('The full jump and fall width at both mouths is clear of walls, including either edge of the boots', () => {
  for (const r of ascents)
    for (const dir of [-1, 1]) {
      const g = start(r.top)
      const motion = { right: dir === 1, left: dir === -1 }
      step(g, { drop: true })
      hold(g, motion)
      assert.ok(g.hero.ground === r.ledges.at(-1))
      jump(g, motion)
      assert.ok(g.site === r.top.site)
      const below = start(r.bottom)
      jump(below)
      hold(below, motion)
      assert.ok(below.site === r.bottom.site)
      for (const [state, stop] of [
        [g, r.top],
        [below, r.bottom],
      ]) {
        const { x, y, ground } = state.hero
        assert.ok(state.climb === null)
        assert.ok(ground === stop.ground, r.name + ' lost footing at ' + (x - stop.site.left))
        assert.equal(y, ground.surface(x))
        for (const { pieces } of state.site.obstacles)
          for (const w of pieces) {
            if (!w.solid || x + heroSize.half <= w.left || x - heroSize.half >= w.right) continue
            assert.ok(y <= w.surface(x) || y - heroSize.height >= w.bottom, state.site.name)
          }
        saveWalk(state)
        assert.ok(wander(state.storage).hero.ground === ground)
      }
    }
})

test('Each midway shelf opens onto a walkable overlook that can be saved and left from either approach', () => {
  for (const r of ascents)
    for (const up of [true, false]) {
      const { lookout } = r
      const trip = climbInputs(start(up ? r.bottom : r.top), r, up, true)
      const stop = trip.landings.find((p) => p.ground === lookout)
      assert.ok(stop && Math.abs(stop.x - lookout.end) < 12)
      const g = start(r.bottom, stop.x - r.bottom.x, { trail: r.name, foot: 'lookout' })
      assert.ok(g.hero.ground === lookout)
      assert.equal(prompt(g), undefined)
      step(g, { drop: true })
      jump(g, { left: lookout.side < 0, right: lookout.side > 0 })
      assert.ok(g.hero.ground === lookout)
      saveWalk(g)
      const again = wander(g.storage)
      assert.ok(again.hero.ground === lookout)
      assert.equal(again.hero.y, lookout.surface(again.hero.x))
      walkInputs(again, r.bottom.x)
      assert.ok(again.hero.ground === lookout.resting)
      assert.equal(prompt(again).key, 'S')
    }
})

test('Only the lookout opens sideways, even when a save puts the boots on the rim of another shelf', () => {
  for (const r of ascents) {
    const { side, resting } = r.lookout
    const outward = { left: side < 0, right: side > 0 }
    for (const w of r.ledges.filter((s) => s.wide && s !== resting)) {
      const edge = side < 0 ? w.left : w.right
      for (const inset of [0, 2]) {
        const g = start(r.bottom, edge - r.bottom.x - side * inset, {
          trail: r.name,
          foot: 'perch',
          rest: w.rest,
        })
        assert.ok(g.hero.ground === w)
        hold(g, outward, rate)
        const where = r.name + ' shelf ' + w.rest
        assert.ok(g.hero.ground === w, where)
        assert.ok(g.hero.x >= r.left && g.hero.x <= r.right, where)
        jump(g, outward)
        if (w === r.ledges.at(-1)) assert.ok(g.hero.ground === r.top.ground, where)
        else assert.ok(g.climb === r && g.hero.y <= w.top, where)
        saveWalk(g)
        assert.equal(wander(g.storage).hero.y, g.hero.y, where)
      }
    }
  }
})

test('A missed jump is caught by the last broad landing, including at the side of the lookout', () => {
  for (const r of ascents) {
    for (const ledge of r.perches.filter((s) => !s.wide)) {
      const x = (ledge.left + ledge.right) / 2
      const g = start(r.bottom, x - r.bottom.x, { trail: r.name, foot: 'perch', rest: ledge.rest })
      const side = x < r.bottom.x ? 1 : -1
      hold(g, { left: side < 0, right: side > 0 }, rate / 3)
      hold(g, {}, rate * 2)
      assert.ok(g.hero.ground && g.hero.y - ledge.top <= 265, r.name)
      const y = g.hero.y
      returnToPath(g)
      assert.equal(g.hero.y, y)
    }
    const shelf = r.lookout.resting
    const g = start(r.bottom, r.lookout.side * 139, { trail: r.name, foot: 'perch', rest: shelf.rest })
    step(g, { drop: true })
    hold(g, { right: r.lookout.side === 1, left: r.lookout.side === -1 }, rate * 2)
    assert.ok(g.hero.ground && g.hero.y > shelf.top && g.hero.y - shelf.top <= 265)
  }
})

test('Moving the mouths with the road still leaves an old grip near either end in the same climb', () => {
  for (const r of ascents) {
    for (const y of [r.cap.top - 47, r.bottom.y + 18]) {
      const g = start(r.bottom, 0, { trail: r.name, foot: 'grip', y })
      assert.equal(g.hero.ground.id, 'perch')
      assert.ok(g.climb === r)
      hold(g, {})
      assert.equal(g.hero.ground.id, 'perch')
    }
  }
})

test('A former grip save settles on a real step without visiting either end of the climb', () => {
  for (const r of ascents)
    for (const offset of [-24, 0, 24])
      for (let y = r.bottom.y; y >= r.cap.top; y -= 11) {
        const g = start(r.bottom, offset, { trail: r.name, foot: 'grip', y, seen: [r.top.site.id] })
        assert.ok(g.climb === r)
        assert.equal(g.hero.ground.id, 'perch')
        assert.deepEqual([...g.seen], [r.top.site.id])
        assert.ok(Math.abs(g.hero.y - y) <= 265)
        saveWalk(g)
        assert.equal(wander(g.storage).hero.y, g.hero.y)
      }
})

test('The opposite walls of each fork reconnect at the next broad landing', () => {
  let count = 0
  for (const r of ascents) {
    const rests = r.ledges.filter((w) => w.wide)
    const forks = r.perches.slice(r.ledges.length)
    for (const [i, base] of rests.entries()) {
      const next = rests[i + 1]
      if (!next) continue
      const wall = forks.filter((w) => w.top < base.top && w.top > next.top)
      if (!wall.length) continue
      const g = start(r.bottom, 0, { trail: r.name, foot: 'perch', rest: base.rest })
      assert.ok(g.hero.ground === base)
      for (const w of [...wall, next]) {
        const x = (w.left + w.right) / 2
        for (let n = 0; n < rate; n++) {
          const dx = x - g.hero.x
          step(g, { left: dx < -4, right: dx > 4, jump: n === 0, held: true })
          if (g.hero.ground) break
        }
        hold(g, {}, 12)
        const label = r.name + ' at ' + w.top
        assert.ok(g.hero.ground === w, label)
        saveWalk(g)
        assert.ok(wander(g.storage).hero.ground === w, label)
        if (w !== next) count++
      }
    }
  }
  assert.equal(
    count,
    ascents.reduce((total, r) => total + r.perches.length - r.ledges.length, 0),
  )
  assert.ok(count > 0)
})
