import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/clockwork/index.js'
import { front, layers } from '../../src/lands/clockwork/behind.js'
import { agreed } from '../../src/lands/clockwork/look/behind/case.js'
import { limping, lost, mended } from '../../src/lands/clockwork/look/behind/tooth.js'
import { lamps } from '../../src/lands/clockwork/look/lamps.js'
import { music } from '../../src/lands/clockwork/music.js'

const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const start = (col, row, more) => open('clockwork', { ...at(col, row), ...more })
const hung = (land) => land.things.filter((it) => it.look in lamps && it.cord)
const behind = (land, name) => land.state.behind.far.find((it) => it.act.name === name)

test('No two lamps of the same kind hang beside each other, but for the gas in the walls', () => {
  const { land } = start(47, 36)
  const all = hung(land).filter((it) => it.look !== 'gas')
  assert.ok(new Set(all.map((it) => it.look)).size >= 12)
  const near = all.flatMap((one) =>
    all.filter(
      (other) =>
        other.x > one.x && other.look === one.look && Math.hypot(other.x - one.x, other.y - one.y) < 260,
    ),
  )
  assert.equal(near.length, 0)
})

test('A lamp without a flame gives no light, and all others do', () => {
  const { land, w } = start(47, 36)
  for (const it of hung(land)) {
    const light = it.kind.light(it, w)
    assert.equal(!!light, lamps[it.look].power !== 0, it.look)
  }
})

test('One planet of the orrery is always on the side where she is', () => {
  const { h, run, thing } = start(48, 36)
  const it = thing('orrery')
  run('', 400)
  assert.ok(Math.cos(it.to) < 0)
  Object.assign(h, at(76, 36))
  run('', 400)
  assert.ok(Math.cos(it.to) > 0)
})

test('The clock on the bottom of the channel lights up while she stands over it', () => {
  const { land, h, run } = start(59, 94)
  const clocks = land.things.filter((it) => it.sort && it.lit !== undefined)
  assert.equal(clocks.length, 5)
  run('', 120)
  const lit = clocks.filter((it) => it.lit === 1)
  assert.equal(lit.length, 1)
  assert.ok(Math.abs(lit[0].x - h.x) < 22)
})

test('The woman of tin lets herself down before she sits, and stands up with her', () => {
  const { h, run, thing } = start(184, 76)
  const it = thing('tincopy')
  run('', 90)
  assert.equal(it.down, 0)
  assert.ok(run('down', 200, () => h.sit > 0.2))
  assert.equal(it.sits, false)
  assert.ok(run('down', 600, () => it.sits && it.down === 9))
  run('right', 40)
  assert.ok(run('', 300, () => it.down === 0))
})

test('She runs down after a while and goes on once somebody sits with her', () => {
  const { run, thing } = start(184, 76)
  const it = thing('tincopy')
  it.ran = 27
  run('', 90)
  assert.ok(it.ran > 26)
  assert.ok(run('down', 600, () => it.ran < 1))
})

test('Both pendulums agree for a moment every ninety seconds', () => {
  assert.equal(agreed(44), 1)
  assert.equal(agreed(134), 1)
  assert.equal(agreed(0), 0)
  assert.equal(agreed(80), 0)
})

test('The house in the distance goes dark where she looks and shows an hour when she sits', () => {
  const { land, run } = start(141, 58)
  const it = behind(land, 'shy-house')
  run('left', 6)
  run('', 2200)
  assert.equal(it.on.filter(Boolean).length, 0)
  run('down', 700)
  // XII, thirteen windows across.
  const row = (n) => it.on.slice(n * 13, n * 13 + 13).map((one) => (one ? '#' : '.')).join('') // prettier-ignore
  assert.equal(row(0), '..#...#.#.#..')
  assert.equal(row(3), '....#...#.#..')
})

test('The oiler walks where he is while she walks and rides away while she stands', () => {
  const { land, h, run } = start(110, 76)
  const it = behind(land, 'oiler')
  for (let n = 0; n < 4; n++) {
    run('right', 60)
    run('left', 60)
  }
  const before = it.a
  assert.ok(Math.abs(before + 1.2) < 0.7)
  assert.ok(Math.abs(h.vx) > 20)
  run('', 480)
  assert.ok(it.a > before + 2)
})

test('A tooth falls once the hour is free, and she hears it nine seconds later', () => {
  const { w, land, run } = start(141, 58, { found: ['on:clockwork/hour'] })
  assert.equal(mended(w), 0)
  assert.ok(run('', 4000, () => land.kept.toothAt > 0))
  const heard = []
  const { noise } = w
  w.noise = (name, ...rest) => {
    heard.push(name)
    return noise(name, ...rest)
  }
  const from = w.time
  assert.ok(run('', 1500, () => heard.includes('thud')))
  assert.ok(w.time - from > 8.5 && w.time - from < 10)
  assert.equal(mended(w), 1)
  assert.equal(lost(w, 17), null)
  assert.notEqual(lost(w, 3), null)
})

test('A wheel without a tooth skips one beat on every turn, and later there is one of wood', () => {
  const { w, land, run } = start(141, 58, { kept: { toothAt: -4 } })
  assert.equal(mended(w), 4)
  assert.notEqual(lost(w, 17), null)
  land.kept.toothAt = 1
  const gone = (time) => limping({ ...w, time, lands: w.lands, visits: () => 1 })
  assert.equal(gone(25), 96)
  assert.equal(gone(50), 192)
  assert.equal(gone(24.9), 96)
  land.kept.toothAt = -4
  run('', 60)
  assert.ok(w.on(land, 'wooden-tooth'))
})

test('Not before the third visit an arrow pushes the hand back, once in a game', () => {
  const { w, land, run, thing } = start(120, 36)
  const [it, dial] = [thing('shade'), thing('dial')]
  run('', 1300)
  assert.equal(it.age, -1)
  w.visits = () => 3
  assert.ok(run('', 1300, () => it.age >= 0))
  assert.ok(run('', 1300, () => dial.slip > 0))
  assert.ok(run('', 1300, () => it.age < 0))
  assert.ok(run('', 6000, () => dial.slip === 0))
  run('', 1300)
  assert.equal(it.age, -1)
  assert.ok(land)
})

test('In the Long Quiet the music loses one voice after the other, and the beat is the last', () => {
  const { w, h, land } = start(85, 94, { found: ['on:clockwork/ballroom', 'on:clockwork/hour'] })
  const heard = (col) => {
    Object.assign(h, at(col, 94))
    const { mix } = music(w, land)
    return ['run', 'second', 'floor', 'lead', 'beat'].filter((name) => mix[name] > 0)
  }
  assert.deepEqual(heard(90), ['run', 'second', 'floor', 'lead', 'beat'])
  assert.deepEqual(heard(118), ['second', 'floor', 'lead', 'beat'])
  assert.deepEqual(heard(128), ['floor', 'lead', 'beat'])
  assert.deepEqual(heard(140), ['lead', 'beat'])
  assert.deepEqual(heard(160), ['beat'])
  assert.deepEqual(heard(180), [])
})

test('Every puzzle that sets something going brings a voice, and the last wheel takes a stroke', () => {
  const quiet = start(70, 36)
  const loud = start(70, 36, { found: ['gate', 'lift', 'hour', 'ballroom', 'beat'].map((one) => 'on:clockwork/' + one) }) // prettier-ignore
  const [before, after] = [quiet, loud].map(({ w, land }) => music(w, land).mix)
  for (const name of ['lead', 'floor', 'run', 'second']) assert.ok(after[name] > before[name], name)
  assert.equal(after.beat, before.beat)
  assert.equal(music(quiet.w, quiet.land).tock, 1)
  assert.equal(music(loud.w, loud.land).tock, 0)
})

test('Everything behind and before the picture can live a minute, also with reduced motion', () => {
  for (const reduced of [false, true])
    for (const [col, row] of [
      [141, 58],
      [120, 36],
      [62, 36],
      [165, 96],
      [168, 18],
      [18, 56],
    ]) {
      // prettier-ignore
      const { w, land, run } = start(col, row, { found: ['on:clockwork/hour'] })
      w.reduced = reduced
      run('', 1200)
      run('down', 3600)
      const { far, close } = land.state.behind
      assert.equal(close.length, front.length)
      for (const it of far) assert.ok(Number.isFinite(it.x) && Number.isFinite(it.y), it.name)
    }
  assert.ok(layers.length > 10)
})
