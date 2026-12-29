import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wander, step, prompt, saveWalk, returnToPath } from '../../src/explore/walk.js'
import { sections, keeps, proofs } from '../../src/explore/hollows/paths.js'
import { level, waterLift, millTurns, deck } from '../../src/explore/hollows/travel.js'
import { districts } from '../../src/explore/routes.js'

const tools = ['bell', 'prism', 'kite']
const credentials = [
  'splice',
  'negative-print',
  'backstage',
  'night-parcel',
  'market-seen',
  'imprint-tide',
  'empty-tide',
  'low-bell',
]
function start(w, x, finds = tools) {
  let data = JSON.stringify({
    id: w.site.id,
    foot: w.id,
    hollow: w.hollow,
    x: w.hollow ? x : x - w.site.left,
    trail: w.trail,
    finds,
  })
  const storage = { getItem: () => data, setItem: (_, value) => (data = value) }
  const g = wander(storage)
  assert.equal(g.hero.ground.id, w.id)
  return g
}
function ticks(g, n, input = {}) {
  for (let i = 0; i < n; i++) step(g, input)
}
function enter(name, index = 0, flags = tools) {
  const p = sections.get(name).doors[index]
  const g = start(p.outside, p.at, flags)
  step(g, { use: true })
  ticks(g, 70)
  assert.equal(g.hollow, name)
  return g
}
function walk(g, x, extra = {}) {
  const dir = Math.sign(x - g.hero.x)
  for (let i = 0; i < 1500 && dir * (x - g.hero.x) > 4; i++)
    step(g, { left: dir < 0, right: dir > 0, ...extra })
  ticks(g, 9, extra)
  assert.ok(Math.abs(g.hero.x - x) < 6, 'Heading for ' + x + ' from ' + g.hero.x)
}
function jump(g, key, up = false) {
  const r = sections.get(g.hollow),
    w = level(r, key) ?? r.car.find((v) => v.key === key)
  const h = g.hero
  const dir = h.x < w.left ? 1 : h.x > w.right ? -1 : 0
  const source = h.ground
  if (dir)
    walk(
      g,
      dir === 1 ? Math.min(w.left - 12, source.right - 9) : Math.max(w.right + 12, source.left + 9),
    )
  const goal = dir === 1 ? w.left + 33 : dir === -1 ? w.right - 33 : h.x
  for (let j = 0; j < 189; j++) {
    step(g, { held: true, jump: j === 0, up, right: h.x < goal - 5, left: h.x > goal + 5 })
    if (h.ground) break
  }
  ticks(g, 9)
  assert.equal(
    h.ground?.key,
    key,
    source.key +
      ' to ' +
      key +
      ' at ' +
      Math.round(h.x) +
      ',' +
      Math.round(h.y) +
      ' landed ' +
      h.ground?.key,
  )
}
function drop(g, n = 190) {
  step(g, { drop: true })
  ticks(g, n)
}
function ring(g) {
  ticks(g, 48)
  step(g, { slot: 1 })
}
function lit(g, left = false) {
  step(g, { left, right: !left })
  step(g, { slot: 2 })
  ticks(g, 5)
}
test('Both sides of every threshold survive a save and a walk back out', () => {
  for (const r of sections.values())
    for (const [i, p] of r.doors.entries()) {
      const g = enter(r.id, i, [...tools, ...credentials])
      const reload = wander(g.storage)
      assert.equal(reload.hero.ground.key, p.foot)
      assert.equal(prompt(reload)?.key, 'E', p.site.id)
      step(reload, { use: true })
      ticks(reload, 70)
      assert.equal(reload.hero.ground?.id, p.outside.id)
      assert.equal(wander(g.storage).hero.ground.id, p.outside.id)
    }
})
test('The mill sends the raft up to the west flue, with a way back to the spillway', () => {
  const g = enter('mill', 2)
  walk(g, 931)
  jump(g, 'sill')
  walk(g, 781)
  ring(g)
  assert.ok(g.finds.has('head-water'))
  ticks(g, 510)
  assert.equal(waterLift(g), 148)
  walk(g, 699)
  walk(g, 575, { up: true })
  ticks(g, 115)
  step(g, { jump: true, held: true })
  ticks(g, 94, { held: true })
  assert.equal(g.hero.ground?.key, 'raft148')
  jump(g, 'dock')
  walk(g, 170)
  step(g, { slot: 3 })
  ticks(g, 672, { holdTool: true })
  ticks(g, 96)
  assert.equal(g.hero.ground?.key, 'cup')
  lit(g, true)
  assert.ok(g.finds.has(proofs[0]))
  jump(g, 'weir')
  jump(g, 'lip')
  walk(g, 689)
  assert.equal(prompt(g)?.name, 'Millrace')
})
test('The root village can be left without a tool. The moths demand a night exposure', () => {
  const first = enter('tree', 3, [])
  walk(first, 1212)
  jump(first, 'pad')
  jump(first, 'lace', true)
  jump(first, 'store', true)
  const g = enter('tree', 1)
  walk(g, 268)
  step(g, { slot: 3 })
  ticks(g, 278, { holdTool: true })
  assert.ok(g.finds.has('pollen'))
  walk(g, 131)
  ticks(g, 76)
  assert.equal(g.hero.ground.key, 'hive')
  lit(g, true)
  assert.ok(!g.finds.has(proofs[1]))
  g.night = true
  lit(g, true)
  assert.ok(g.finds.has(proofs[1]))
  for (const k of ['bud2', 'fork', 'bud3', 'loft']) jump(g, k)
  walk(g, 1090)
  assert.equal(prompt(g).name, 'The Blind')
})
test('A refracted path leads to the echo above the mines', () => {
  const g = enter('mount', 1)
  jump(g, 'wing')
  lit(g, true)
  assert.ok(g.finds.has('iris'))
  for (const k of ['moon', 'rime', 'eye']) jump(g, k)
  walk(g, 156)
  ring(g)
  assert.ok(g.finds.has(proofs[2]))
  drop(g)
  assert.equal(g.hero.ground.key, 'notch')
  drop(g)
  assert.equal(g.hero.ground.key, 'bed')
  walk(g, 856)
  assert.equal(prompt(g).name, 'The Bat Cathedral')
})
test('The lower bell only rings dry. Deliver a developed letter across the night market', () => {
  const p = sections.get('bazaar').doors[2]
  const g = start(p.outside, p.at, [...tools, 'imprint-tide'])
  ring(g)
  assert.ok(!g.finds.has('low-bell'))
  walk(g, p.at - 443)
  ring(g)
  assert.ok(g.finds.has('empty-tide'))
  ticks(g, 375)
  walk(g, p.at)
  ring(g)
  assert.ok(g.finds.has('low-bell'))
  step(g, { use: true })
  ticks(g, 80)
  assert.equal(g.hollow, 'bazaar')
  walk(g, 1768)
  jump(g, 'press')
  lit(g, true)
  assert.ok(g.finds.has('dead-letter'))
  drop(g)
  walk(g, 415)
  step(g, { use: true })
  assert.ok(!g.finds.has('night-parcel'))
  g.night = true
  step(g, { use: true })
  assert.ok(g.finds.has('night-parcel'))
  walk(g, 101)
  for (const k of ['street', 'cloth', 'lantern', 'loft']) jump(g, k)
  walk(g, 1142)
  assert.equal(prompt(g).name, 'Undelivered')
})
test('An out-of-order strike resets only the print run. The reward survives a return', () => {
  const g = enter('past', 0, [...tools, ...proofs, 'splice', 'night-parcel'])
  walk(g, 188)
  jump(g, 'screen')
  lit(g)
  assert.ok(g.finds.has('negative-print'))
  for (const k of ['foot', 'arch', 'post']) jump(g, k)
  ring(g)
  assert.equal(g.print, 1)
  jump(g, 'arch')
  walk(g, 661)
  ring(g)
  assert.equal(g.print, 0)
  jump(g, 'post')
  ring(g)
  jump(g, 'arch')
  jump(g, 'foot')
  ring(g)
  jump(g, 'arch')
  walk(g, 661)
  ring(g)
  assert.ok(g.finds.has('letterpress'))
  jump(g, 'post')
  jump(g, 'tower')
  jump(g, 'wire')
  jump(g, 'paper')
  walk(g, 821)
  assert.ok(g.finds.has('printed-letter'))
  saveWalk(g)
  assert.equal(wander(g.storage).hero.ground.key, 'paper')
})
test('The return address needs both halves and only reveals itself by moonlight', () => {
  const s = districts.get('unfinished')
  const w = s.journey.decks.find((w) => w.trail === 'The Author’s Crossing')
  const g = start(w, s.left + 6430, [...tools, 'ink-bridge', 'letterpress', 'printed-letter'])
  lit(g)
  assert.ok(!g.finds.has('addressed'))
  g.finds.add('homecoming')
  lit(g)
  assert.ok(g.finds.has('addressed'))
  const p = sections.get('sign').doors[0]
  const sign = start(p.outside, p.at - 36, [...g.finds])
  lit(sign)
  assert.ok(!sign.finds.has('backstage'))
  sign.night = true
  lit(sign)
  assert.ok(sign.finds.has('backstage'))
  walk(sign, p.at)
  step(sign, { use: true })
  ticks(sign, 80)
  for (const k of ['strut', 'foot', 'first', 'rim', 'pin', 'cross']) jump(sign, k)
  walk(sign, 1291)
  ring(sign)
  for (const k of ['top', 'wire', 'balcony']) jump(sign, k)
  walk(sign, 205)
  assert.ok(sign.finds.has('missing-star'))
  returnToPath(sign)
  assert.equal(sign.hero.ground.key, 'balcony')
  assert.ok(wander(sign.storage).finds.has('missing-star'))
})
test('Old saves cannot place a traveller on a locked bridge', () => {
  const r = sections.get('mount'),
    v = level(r, 'moon')
  const g = wander({
    getItem: () => JSON.stringify({ id: v.site.id, hollow: r.id, trail: r.name, x: 600, foot: v.id }),
  })
  assert.equal(g.hollow, null)
  assert.equal(new Set(keeps).size, keeps.length)
})
test('The bell operates the mine cage in both directions and the moving cage exposes a seam', () => {
  const g = enter('mount', 2)
  walk(g, 199)
  jump(g, 'cage0')
  ring(g)
  ticks(g, 303)
  lit(g)
  assert.ok(g.finds.has('cage-light'))
  ticks(g, 313)
  assert.equal(g.hero.ground?.key, 'cage411')
  ring(g)
  ticks(g, 614)
  assert.equal(g.hero.ground?.key, 'cage0')
})
test('A return trip can reverse the mill current and expose the pool beneath the timbers', () => {
  const g = enter('mill', 2)
  walk(g, 931)
  jump(g, 'sill')
  walk(g, 781)
  ring(g)
  ticks(g, 510)
  ring(g)
  ticks(g, 510)
  assert.equal(waterLift(g), 0)
  assert.equal(wander(g.storage).drained, true)
  walk(g, 632, { down: true })
  ticks(g, 126, { down: true })
  lit(g, true)
  assert.ok(g.finds.has('silver-fry'))
  walk(g, 970)
  jump(g, 'bank')
  walk(g, 1050)
  assert.equal(prompt(g)?.name, 'Spillway')
})
test('Reduced motion lets the miner stop at the seam, inspect it and continue up', () => {
  const g = enter('mount', 2)
  g.reduced = true
  walk(g, 224)
  jump(g, 'cage0')
  ring(g)
  assert.equal(g.hero.ground.key, 'cage207')
  lit(g)
  assert.ok(g.finds.has('cage-light'))
  saveWalk(g)
  const back = wander(g.storage)
  assert.equal(back.hero.ground.key, 'cage207')
  back.reduced = true
  ring(back)
  assert.equal(back.hero.ground.key, 'cage411')
  jump(back, 'notch')
})
test('The peak can be climbed from below without the light bridge', () => {
  const g = enter('mount', 2)
  walk(g, 1209)
  step(g, { slot: 3 })
  ticks(g, 679, { holdTool: true })
  ticks(g, 90)
  assert.equal(g.hero.ground?.key, 'horn')
  for (const k of ['chin', 'prism', 'ridge', 'peak']) jump(g, k)
  walk(g, 240)
  assert.equal(prompt(g)?.name, 'Glacier Lip')
})
test('An early visit at night can see the closed press but cannot get the parcel', () => {
  const p = sections.get('bazaar').doors[0]
  const g = start(p.outside, p.at)
  assert.notEqual(prompt(g)?.name, 'The Night Exchange')
  g.night = true
  step(g, { use: true })
  ticks(g, 91)
  walk(g, 415)
  step(g, { use: true })
  assert.equal(g.finds.has('night-parcel'), false)
  ticks(g, 813, { right: true })
  assert.ok(g.hero.x < 1211)
  g.night = false
  walk(g, 101)
  step(g, { use: true })
  ticks(g, 91)
  assert.equal(g.hero.ground.id, p.outside.id)
})

test('Every overlapping pair of landings leaves room to stand, throughout each lift stroke', () => {
  for (const r of sections.values()) {
    for (const [i, a] of r.floors.entries())
      for (const b of [...r.floors.slice(i + 1), ...r.car]) {
        const lo = Math.max(a.left, b.left),
          hi = Math.min(a.right, b.right)
        for (let x = lo; x <= hi; x++) {
          const gap = Math.abs(a.surface(x) - b.surface(x))
          assert.ok(gap >= 39, a.id + ' above ' + b.id + ' at ' + x + ' only ' + gap)
        }
      }
  }
})

test('Following the migration with a kite reveals a landing above the cloud pier', () => {
  const s = districts.get('cloud')
  const g = start(s.floor, s.left + 2705)
  step(g, { slot: 3 })
  ticks(g, 600, { holdTool: true })
  ticks(g, 122)
  assert.ok(g.finds.has('kite-mail'))
  assert.equal(g.hero.ground?.trail, 'The Post Wind')
  assert.ok(wander(g.storage).finds.has('kite-mail'))
})
test('The canopy breeze works as an alternate way to wake the Heartwood', () => {
  const s = districts.get('canopy')
  const g = start(s.floor, s.left + 2171, [...tools, 'imprint-nursery'])
  step(g, { slot: 3 })
  ticks(g, 430, { holdTool: true })
  assert.ok(g.finds.has('pollen'))
})

test('Every side route has a way home after a missed landing, even with empty hands', () => {
  for (const r of sections.values()) {
    for (const w of [...r.floors, ...r.car.filter((v) => [0, 148, 207, 411].includes(v.shift))]) {
      const flags = [...keeps, ...credentials]
      if (w.kind === 'raft' && !w.shift) flags.splice(flags.indexOf('head-water'), 1)
      const g = start(w, (w.left + w.right) / 2, flags)
      const h = g.hero
      for (let i = 0; i < 900 && !h.ground?.bed; i++) step(g, { drop: !!h.ground, down: true })
      assert.equal(h.ground?.key, 'bed', w.id)
      const exit = r.doors.find((p) => p.foot === 'bed') ?? r.doors[2]
      if (r.id === 'mill') {
        walk(g, 993, { down: true })
        jump(g, 'bank')
      }
      walk(g, exit.x)
      assert.equal(prompt(g)?.key, 'E', w.id)
      step(g, { use: true })
      ticks(g, 71)
      assert.equal(g.hero.ground?.id, exit.outside.id, w.id)
    }
  }
})

test('The miner can inspect the seam, call the empty cage and recall a moving checkpoint', () => {
  const g = start(sections.get('mount').car[0], 236)
  ring(g)
  ticks(g, 266)
  assert.equal(g.hero.ground.key, 'cage207')
  ticks(g, 65)
  assert.equal(g.hero.ground.key, 'cage207')
  lit(g)
  assert.ok(g.finds.has('cage-light'))
  ticks(g, 289)
  assert.equal(wander(g.storage).hero.ground.key, 'cage411')
  step(g, { drop: true })
  ticks(g, 150)
  assert.equal(g.hero.ground.key, 'bed')
  ring(g)
  ticks(g, 620)
  assert.equal(deck(g).key, 'cage0')
  jump(g, 'cage0')
  ring(g)
  ticks(g, 72)
  step(g, { jump: true, held: true })
  ticks(g, 22, { held: true })
  returnToPath(g)
  assert.equal(g.hero.ground, deck(g))
  assert.equal(g.hero.y, deck(g).top)
})

test('Reversing the mill mid-stroke preserves both the waterline and wheel phase', () => {
  const g = start(level(sections.get('mill'), 'sill'), 774)
  ticks(g, 1200)
  ring(g)
  ticks(g, 242)
  const before = millTurns(g, g.time),
    raised = waterLift(g)
  assert.ok(raised > 50 && raised < 100)
  step(g, { slot: 1 })
  assert.ok(g.drained)
  assert.ok(Math.abs(millTurns(g, g.time) - before) < 1 / 120)
  assert.ok(Math.abs(waterLift(g) - raised) <= 1)
  ticks(g, 482)
  const stopped = millTurns(g, g.time)
  ticks(g, 600)
  assert.equal(waterLift(g), 0)
  assert.ok(Math.abs(millTurns(g, g.time) - stopped) < 1e-6)
})

test('A deliberate descent clears the current even with the kite held', () => {
  const g = start(level(sections.get('tree'), 'den'), 264)
  step(g, { slot: 3, drop: true, down: true })
  ticks(g, 105, { holdTool: true })
  assert.ok(g.hero.y > 450)
  assert.equal(g.flying, false)
  step(g, {})
  step(g, { holdTool: true })
  assert.ok(g.hero.vy < 0)
})

test('Keepers face a stopped visitor, give room and finish speaking if left behind', () => {
  const g = enter('mill', 1)
  walk(g, 910)
  step(g, { use: true })
  ticks(g, 38)
  assert.ok(g.speech)
  assert.ok(Math.abs(g.hero.x - (g.speech.at + g.aside.dx)) >= 29)
  ticks(g, 75, { right: true })
  assert.equal(g.speech, null)
  assert.equal(g.aside, null)
})

test('The press responds differently to missing material and wrong order, and remembers valid strikes', () => {
  const flags = [...tools, 'splice', 'negative-print']
  const post = level(sections.get('past'), 'post')
  const g = start(post, 913, flags)
  ring(g)
  assert.equal(g.misprint.reason, 'parcel')
  g.finds.add('night-parcel')
  ring(g)
  assert.equal(g.misprint.reason, 'proof')
  for (const proof of proofs) g.finds.add(proof)
  ring(g)
  assert.equal(g.misprint, null)
  const back = wander(g.storage)
  assert.equal(back.print, 1)
  jump(back, 'arch')
  walk(back, 661)
  ring(back)
  assert.equal(back.misprint.reason, 'order')
  assert.equal(wander(g.storage).print, 0)
  const stale = wander({
    getItem: () => JSON.stringify({ ...JSON.parse(g.storage.getItem()), finds: flags, print: 2 }),
  })
  assert.equal(stale.print, 0)
})

test('An indoor landing and restore leave the unseen far district off the map until the exit', () => {
  const g = enter('tree', 1)
  const exit = sections.get('tree').doors[3]
  assert.ok(!g.seen.has(exit.site.id))
  step(g, { drop: true })
  ticks(g, 146)
  step(g, { drop: true })
  ticks(g, 180)
  assert.equal(g.hero.ground.key, 'bed')
  const back = wander(g.storage)
  assert.equal(back.hero.ground.key, 'bed')
  assert.ok(!back.seen.has(exit.site.id))
  walk(back, exit.x)
  step(back, { use: true })
  ticks(back, 84)
  assert.ok(back.seen.has(exit.site.id))
})

test('Closing mid-ride preserves cage travel in either direction and respects a change to reduced motion', () => {
  const r = sections.get('mount')
  for (const [startPose, end] of [
    [0, 137],
    [137, 0],
  ]) {
    const g = start(r.car[startPose], 223)
    ring(g)
    ticks(g, 141)
    saveWalk(g)
    const paused = wander(g.storage)
    paused.reduced = true
    ticks(paused, 116)
    assert.equal(paused.hero.ground, g.hero.ground)
    const back = wander(g.storage)
    assert.equal(back.hero.ground, g.hero.ground)
    ticks(back, 490)
    assert.equal(back.hero.ground, r.car[end])
    assert.equal(wander(back.storage).hero.ground, r.car[end])
  }
})

test('Each distinct press advances the reduced-motion cage without waiting for the last echo', () => {
  const g = start(sections.get('mount').car[0], 218)
  g.reduced = true
  for (const key of ['cage207', 'cage411', 'cage0']) {
    step(g, { slot: 1 })
    ticks(g, 30, { holdTool: true })
    assert.equal(g.hero.ground.key, key)
  }
})
