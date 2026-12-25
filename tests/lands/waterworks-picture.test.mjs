import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'
import { work } from '../../src/lands/waterworks/parts/house.js'
import { glows } from '../../src/lands/waterworks/parts/cage.js'
import { music } from '../../src/lands/waterworks/sound.js'

// What the painter has set down: the whole house answers when a mark moves, and who is behind the picture
// answers her.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })

/** The house, and one of those behind it called at once while all others are kept away. */
function stage([col, row], name = '', more = {}) {
  const game = open('waterworks', { ...at(col, row), ...more })
  const { land, run } = game
  const wait = (seconds) => run('', Math.round(seconds * 120))
  const sit = (seconds, until = null) => run('down', Math.round(seconds * 120), until)
  run('', 20)
  const cast = [...land.state.behind.far, ...land.state.behind.close]
  for (const it of cast) {
    if (!it.comes) continue
    const { when, after } = it.comes
    it.comes =
      it.name === name
        ? { when, after: when ? after : 0, chance: 1, rest: 999 }
        : { when: 'nobody ever sets this' }
  }
  return { ...game, wait, sit, it: cast.find((one) => one.name === name) }
}
const lampsOf = (land) =>
  land.things.filter((it) => it.kind.light && it.late !== undefined && it.w === 22)

test('Every lamp sinks while water runs, wherever she is, and burns as before when it is still', () => {
  const { land, w, wait } = stage([176, 36])
  const lamps = lampsOf(land)
  assert.ok(lamps.length > 25, String(lamps.length))
  const near = lamps.reduce((a, b) => (Math.hypot(b.x - w.hero.x, b.y - w.hero.y) < Math.hypot(a.x - w.hero.x, a.y - w.hero.y) ? b : a)) // prettier-ignore
  assert.equal(glows(near, w), 1)
  assert.equal(work(w, land, 'sluice'), 'turns')
  let least = 1
  let steepest = 0
  for (let n = 0, before = 1; n < 100; n++) {
    wait(0.1)
    const now = glows(near, w)
    least = Math.min(least, now)
    steepest = Math.max(steepest, Math.abs(now - before))
    before = now
  }
  assert.ok(least < 0.5, String(least))
  assert.ok(steepest < 0.16, 'never all of a sudden: ' + steepest)
  assert.equal(glows(near, w), 1)
})

test('What is in a tube waits where the glass is nearest to whoever sits there, and hurries when water runs', () => {
  const { land, w, wait, sit } = stage([148, 14])
  const vein = land.things.find((it) => it.kind.layer === -9 && it.path && it.from === 0)
  Object.assign(vein, { at: vein.long * 0.05, wait: 0 })
  sit(7)
  const { at: rests } = vein
  assert.ok(vein.speed < 3, String(vein.speed))
  sit(1)
  assert.ok(Math.abs(vein.at - rests) < 4)
  assert.equal(work(w, land, 'sluice'), 'turns')
  wait(4)
  assert.ok(vein.speed > 130, String(vein.speed))
})

test('The turnstile counts to 404 and begins again', () => {
  const { land, w, thing, run } = stage([161, 36])
  const it = thing('turnstile')
  assert.equal(it.count, 398)
  for (let n = 0; n < 8; n++) run(n % 2 ? 'left' : 'right', 45)
  assert.ok(it.count === 1 || it.count === 2, String(it.count))
  assert.ok(w.lands.get('waterworks') === land)
})

test('The bather over the fire opens her eyes only when nobody looks', () => {
  const { thing, sit, run } = stage([180, 36])
  const it = thing('bather')
  sit(10)
  assert.equal(it.lid, 0)
  // Away from her, with her back to her.
  run('left', 110)
  assert.equal(it.lid, 2)
})

test('The other pump turns two seconds after hers, three times and once more', () => {
  const { land, w, wait } = stage([140, 60], '', { kept: { n: 0 } })
  const it = land.state.behind.far.find((one) => one.name === 'engine')
  assert.equal(work(w, land, 'pump'), 'turns')
  assert.ok(!it.beats.length)
  wait(1)
  const { flows } = land.things.find((one) => one.name === 'house').busy
  assert.equal(it.beats.length, 4)
  assert.ok(Math.abs(it.beats[0] - flows - 2) < 0.02)
  assert.equal(it.told, 0)
  wait(14)
  assert.equal(it.told, 4)
})

test('Seven swim through the far nave, and go under one by one when she stands and looks', () => {
  const { it, run, wait } = stage([118, 36], 'swimmers', { kept: { n: 3 } })
  assert.ok(run('', 240, () => it.here))
  assert.ok(run('', 2700, () => it.watched > 2.5))
  const under = it.under.filter((one) => one > 0.5).length
  assert.ok(under > 0 && under < 7, String(under))
  wait(5)
  assert.ok(it.under.every((one) => one === 1))
  for (let n = 0; n < 18; n++) run(n % 2 ? 'left' : 'right', 60)
  assert.ok(it.under.every((one) => one < 0.5))
})

test('Nobody swims where there is hardly any water', () => {
  const { it, run } = stage([118, 36], 'swimmers', { kept: { n: 1 } })
  run('', 400)
  assert.ok(!it.here)
})

test('An eye comes to the window for whoever sits, and shuts when she gets up', () => {
  const { it, run, sit, wait } = stage([139, 14], 'flank')
  assert.ok(run('', 240, () => it.here))
  assert.ok(
    sit(20, () => it.lid > 0.95),
    'it opens',
  )
  assert.ok(Math.abs(it.speed) < 4)
  run('left', 60)
  assert.ok(it.lid < 0.05)
  run('right', 60)
  for (let n = 0; n < 60 && it.here; n++) run(n % 2 ? 'left' : 'right', 90)
  assert.ok(!it.here, 'it goes on and is gone')
  wait(1)
})

test('A hand is laid on the glass once she has stood for a while, on the side she does not look at', () => {
  const { it, h, run } = stage([110, 58], 'hand', { kept: { n: 0 } })
  assert.ok(!run('', 120 * 6, () => it.here))
  assert.ok(run('', 120 * 3, () => it.here))
  assert.equal(it.side, -h.dir)
})

test('While the great wheel strains lamps and music go; then the far one takes hold and the far lamps catch', () => {
  const { land, w, thing, wait, run } = stage([140, 36], '', { kept: { n: 2 }, gear: ['cable'] })
  const far = (name) => land.state.behind.far.find((one) => one.name === name)
  const [lamp] = lampsOf(land)
  const rod = thing('rod')
  assert.equal(far('kindled').at, null)
  rod.fed = true
  Object.assign(rod, { since: w.time, still: 0 })
  assert.ok(run('', 120 * 13, () => rod.age > 12.6))
  assert.ok(glows(lamp, w) < 0.12)
  assert.equal(music(w, land).mix, 0)
  assert.ok(run('', 120 * 4, () => w.on(land, 'main')))
  wait(0.1)
  const { turn } = far('great-wheel')
  assert.ok(turn < 0.21)
  assert.ok(far('kindled').at > w.time - 0.2)
  wait(10)
  assert.ok(far('great-wheel').turn > turn + 0.3)
  assert.equal(music(w, land).mix, 1)
  wait(8)
  assert.equal(glows(lamp, w), 1)
})

test('With every mark in the hall another voice plays, and none in the cubby', () => {
  const { land, w } = stage([118, 36])
  const heard = [0, 1, 2, 3].map((n) => {
    land.kept.n = n
    return music(w, land).mix
  })
  for (let n = 1; n < 4; n++)
    assert.ok(heard[n].floor > heard[n - 1].floor && heard[n].lead > heard[n - 1].lead)
  assert.equal(heard[0].beat, 0)
  Object.assign(w.hero, at(162, 44))
  assert.equal(music(w, land).mix.beat, 0)
})

test('The pipe follows the water between marks and the hum ends when it settles', () => {
  const pitch = (w) => w.held.get('organ waterworks/resonant').pitch
  for (const [n, tone] of [-12, -9, -7, -5].entries()) {
    const { w, land, wait } = stage([118, 36], '', { kept: { n } })
    assert.equal(pitch(w), tone)
    if (n !== 2) continue
    assert.equal(work(w, land, 'sluice'), 'turns')
    wait(2.5)
    assert.ok(pitch(w) < -7 && pitch(w) > -9)
    assert.ok(w.held.has('hum waterworks/resonant-runs'))
    wait(6)
    assert.equal(pitch(w), -9)
    assert.ok(!w.held.has('hum waterworks/resonant-runs'))
  }
})
