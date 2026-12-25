import assert from 'node:assert/strict'
import test from 'node:test'
import { step } from '../../../src/game/index.js'
import { soundtrack } from '../../../src/frontier/audio.js'
import { judge, rightIn } from '../../../src/lands/kit/parts/tapes/sings.js'
import { holds } from '../../../src/lands/sound/held.js'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/ears.js'

const place = (col, more) => {
  const all = open(bench, { x: 18000 + col * 16, y: 6400 + 11 * 16, ...more })
  all.run('', 30)
  // Walks to a place on foot and stands there.
  all.go = (x) => {
    const way = x > all.h.x ? 'right' : 'left'
    all.run(way, 1200, () => Math.abs(all.h.x - x) < 5)
    all.run('', 40)
    assert.ok(Math.abs(all.h.x - x) < 9, 'stands at ' + all.h.x + ', not ' + x)
  }
  all.use = () => {
    all.run('use')
    all.run('', 20)
  }
  return all
}

test('A round is worth as many notes as stand where they belong', () => {
  assert.equal(rightIn([0, 2, 4], [0, 4, 4]), 2)
  assert.deepEqual(judge({ a: [0, 1, 2], b: [2, 1, 0, 3] }, [2, 1, 0]), { name: null, right: 1 })
  assert.deepEqual(judge({ a: [0, 1, 2], b: [2, 1, 0] }, [2, 1, 0]), { name: 'b', right: 3 })
  assert.deepEqual(judge({ a: [0, 1, 2] }, [0, 1]), { name: null, right: null })
})

test('She plays a choir by hand: every note shows, a wrong round says how many were right', () => {
  const { w, land, thing, go, use, run } = place(36)
  const choir = thing('glasses')
  const at = (i) => choir.x + (i - 2) * 20
  const play = (...voices) => {
    for (const i of voices) {
      go(at(i))
      use()
    }
  }
  // The voices stand at 2, 0, 4, 1, 3. This is 0, 2, 3 and one of `door`'s notes is wrong.
  play(1, 0, 4)
  assert.deepEqual(choir.row, [0, 2, 3])
  assert.deepEqual(
    w.notes.map((one) => one.note).filter((note) => note === 3),
    [3],
  )
  run('', 120)
  assert.deepEqual([choir.told.name, choir.told.right], [null, 2])
  assert.ok(!w.on(land, 'door') && !w.on(land, 'gate'))
  run('', 600)
  assert.equal(choir.row.length, 0)
  play(1, 0, 2)
  run('', 120)
  assert.equal(choir.told.name, 'door')
  assert.ok(w.on(land, 'door'))
})

test('Half a round is answered after three seconds and begins again', () => {
  const { thing, go, use, run } = place(36)
  const choir = thing('glasses')
  go(choir.x)
  use()
  run('', 200)
  assert.equal(choir.told, null)
  run('', 200)
  assert.deepEqual([choir.told.name, choir.told.right], [null, null])
  use()
  assert.deepEqual(choir.row, [4])
})

test('Voices that stand apart sing to a choir, and its song stays in the save', () => {
  const { w, land, thing, go, use, run } = place(58)
  const voice = (id) => {
    go(thing(id).x)
    use()
  }
  voice('small')
  use()
  voice('big')
  run('', 120)
  assert.deepEqual(thing('pond').row, [4, 4, 0])
  assert.ok(w.on(land, 'rain') && w.found.has('on:ears/rain'))
})

test('A tune lights the voices it would need, but nobody has sung them', () => {
  const { w, h, thing, run } = place(36)
  const choir = thing('glasses')
  w.call('tune:tide', h.x, h.y - 20, null, 400)
  run('', 10)
  assert.equal(choir.heard.name, 'tune:tide')
  assert.equal(choir.row.length, 0)
})

test('A song with a time of its own ends again', () => {
  const { w, land, thing, go, use, run } = place(44)
  const lamps = thing('lamps')
  go(lamps.x + 24)
  use()
  use()
  go(lamps.x - 24)
  use()
  run('', 100)
  assert.ok(w.on(land, 'weather'))
  run('', 260)
  assert.ok(!w.on(land, 'weather'))
})

test('A bell is called bell whatever its size, rings what heeds it once, and switches off again', () => {
  const { w, land, thing, go, use, run } = place(66)
  go(thing('bell').x)
  use()
  assert.equal(w.rings.findLast((one) => one.by === thing('bell')).name, 'bell')
  assert.ok(w.on(land, 'rung'))
  const answer = w.rings.filter((one) => one.by === thing('triangle'))
  assert.equal(answer.length, 1)
  assert.equal(answer[0].note, 4)
  run('', 360)
  assert.ok(!w.on(land, 'rung'))
  go(thing('gong').x)
  use()
  const gong = w.rings.findLast((one) => one.by === thing('gong'))
  assert.deepEqual([gong.name, gong.sound, gong.range], ['bell', 'gong', 700])
})

test('What she throws rings a bell too', () => {
  const { w, thing, run } = place(66)
  const bell = thing('bell')
  const stone = {
    id: 'stone',
    kind: { box: () => null },
    x: bell.x,
    y: bell.y - 10,
    w: 10,
    h: 10,
    vx: 200,
    vy: 0,
  }
  w.awake.push(stone)
  bell.kind.step(bell, w, step)
  assert.ok(w.time - bell.rang < 0.1)
  run('', 10)
})

test('Horn, shell and cone turn to her while her headphones play, nod in the bar and then hear their tune', () => {
  const { g, w, land, h, thing, go, run } = place(18)
  const horn = thing('horn')
  run('', 40)
  assert.ok(horn.way < 0, 'she is on its left')
  const nods = new Set()
  for (let i = 0; i < 400; i++) {
    run('')
    nods.add(horn.nod)
  }
  assert.deepEqual([...nods].sort(), [0, 1])
  go(horn.x + 40)
  run('', 60)
  assert.equal(horn.way, 1)
  // Sitting still she takes them off, and it looks where it always looked.
  run('down', 600)
  assert.ok(w.quiet > 0.9 && horn.nod === 0)
  g.world.reduced = true
  run('', 200)
  assert.equal(horn.nod, 0)
  w.call('tune:tide', h.x, h.y - 20, null, 400)
  run('', 500)
  assert.ok(w.on(land, 'heard') && horn.open === 1 && w.kept(horn))
})

test('The land is loaded with its open ears', () => {
  const { thing, land, w } = place(18, { found: ['ears/shell'] })
  const shell = land.things.find((it) => it.look === 'shell')
  assert.equal(w.kept(shell), shell.open === 1)
  assert.equal(thing('horn').open, 0)
})

function listening(t, col) {
  const all = place(col)
  const messages = []
  globalThis.__hermaticAudio = (json) => messages.push(JSON.parse(json))
  t.after(() => delete globalThis.__hermaticAudio)
  const sound = soundtrack()
  sound.resume()
  const live = (keys, ticks) => {
    for (let i = 0; i < ticks; i++) {
      all.run(keys)
      sound.update(all.g, step)
    }
  }
  // A held tone is the only one that begins where the last one ended.
  const held = () =>
    messages.filter((one) => one.bus === 'effects' && one.duration === 0.2 && one.attack === 0.1)
  return { ...all, sound, messages, live, held }
}

test('A held sound follows its value without a jump and is gone when nobody asks', (t) => {
  const { w, live, held, messages, sound } = listening(t, 74)
  live('', 120)
  live('right', 100)
  const first = held().filter((_, i) => i % 3 === 0)
  assert.ok(first.length > 8)
  for (const [i, one] of first.slice(1).entries()) assert.ok(Math.abs(one.hz / first[i].to - 1) < 1e-9)
  assert.ok(first.at(-1).to > first[0].hz * 1.2 && first.at(-1).gain > first[0].gain)
  live('left', 200)
  assert.ok(held().at(-3).to < first.at(-1).to)
  live('left', 300)
  messages.length = 0
  live('', 120)
  assert.equal(w.held.size, 0)
  assert.equal(held().length, 0)
  sound.stop()
  messages.length = 0
  w.hold('drone', {})
  sound.update({ wild: w }, step)
  assert.equal(messages.length, 0)
})

test('The two falls sound an octave apart and no high glass keeps ringing', () => {
  const falling = (pitch) => holds.glass({ pitch, at: 0 }).map((one) => one.hz)
  assert.deepEqual(
    falling(9),
    falling(4).map((hz) => hz * 2),
  )
  for (const name of ['glass', 'chord', 'organ', 'wire', 'thread', 'hum', 'radio'])
    for (let at = 0; at < 8; at += 0.25) {
      const pitch = name === 'glass' ? 9 : 5
      const sounding = holds[name]({ pitch, at }).filter((one) => one.wave !== 'noise' && one.gain)
      assert.ok(sounding.length && sounding.every((one) => one.hz <= 700), name)
    }
})

test('The chord goes from one to eight and the same way back', () => {
  const at = (n) => JSON.stringify(holds.chord({ pitch: 0, at: n }).map((one) => one.gain.toFixed(6)))
  const loud = (n) => holds.chord({ pitch: 0, at: n }).reduce((sum, one) => sum + one.gain, 0)
  assert.equal(at(3.4), at(5.4))
  for (let n = 0; n < 16; n += 0.05) {
    assert.ok(loud(n) > 0.05 && loud(n) < 0.35)
    // What changes its height is silent while it does.
    const [a, b] = [n, n + 0.05].map((one) => holds.chord({ pitch: 0, at: one }))
    for (const [i, one] of a.entries())
      if (one.hz !== b[i].hz) assert.ok(one.gain < 0.001 || b[i].gain < 0.001, 'at ' + n)
  }
  for (const [name, make] of Object.entries(holds))
    for (const pitch of [-5, 0, 2.5, 12]) {
      const tones = make({ pitch, at: 1.5 })
      assert.equal(tones.length, make({ pitch: 1, at: 0 }).length, name)
      assert.ok(
        tones.every((one) => one.hz > 15 && one.hz < 12000 && one.gain < 0.1),
        name + pitch,
      )
    }
})
