import assert from 'node:assert/strict'
import test from 'node:test'
import { cartridges as atlas } from '../../../src/trails/atlas.js'
import { keep } from '../../../src/lands/index.js'
import { oldPage, screen } from '../../../src/lands/kit/paint/oldpage.js'
import { cartridges, tunes, lengthOf, notesOf, markOf } from '../../../src/lands/kit/tunes.js'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/handheld.js'

const [left, top] = bench.at
const x = (col) => left + col * 16
const y = (row) => top + row * 16
const at = (col, row = 14, more = {}) =>
  open(bench, { x: x(col), y: y(row), gear: ['handheld'], ...more })
const still = (h) => assert.ok(h.ground, 'she stands')

test('Nothing happens on E before she owns it', () => {
  const { h, w, run } = open(bench, { x: x(26), y: y(14) })
  run('use', 60)
  assert.ok(!h.looking && !h.old)
  assert.equal(w.gear.prompt(h), null)
})

test('A small thing answers E, and whoever goes on holding it looks at the old page all the same', () => {
  for (const passing of [true, false]) {
    const { h, w, land, run } = at(26)
    let answered = 0
    const kind = { passing, prompt: () => 'Touch', use: () => (answered++, 'operate') }
    w.add(land, { kind, x: h.x, y: h.y, w: 20, h: 20 })
    run('', 10)
    run('use', 5)
    run('', 60)
    assert.ok(!h.looking && answered === 1)
    run('use', 90)
    assert.equal(!!h.looking, passing)
    assert.equal(answered, 2)
    run('', 60)
    assert.ok(!h.looking)
  }
})

test('The old bridge carries her only as long as the screen is up', () => {
  const { h, run, events } = at(7)
  run('', 10)
  run('use', 40)
  assert.ok(h.looking && h.old)
  run('use+right', 200)
  still(h)
  assert.equal(h.ground.kind, 'boards')
  assert.equal(h.y, y(16))
  assert.ok(h.x > x(13) && h.x < x(20), 'half speed')
  run('', 90, () => events.includes('rewind'))
  assert.ok(events.includes('rewind'), 'the thorns below were real all along')
  run('', 200)
  still(h)
  assert.ok(h.x < x(9), 'she is back on ground that is there')
})

test('A long wait on old ground still ends on firm ground', () => {
  const { h, run, events } = at(7)
  run('', 60)
  run('use', 40)
  run('use+right', 180)
  run('use', 1600)
  run('', 700)
  assert.equal(events.filter((one) => one === 'rewind').length, 1)
  still(h)
  assert.ok(h.x < x(9))
})

test('A wall from later stops her, and lets her pass through the screen', () => {
  const { h, run } = at(22)
  run('', 5)
  run('right', 60)
  assert.ok(h.x < x(23))
  run('use', 40)
  run('use+right', 130)
  assert.ok(h.x > x(25), String((h.x - left) / 16))
  run('', 30)
  assert.ok(!h.old && !h.looking)
})

test('Let go inside a wall, it stays open until she is out, without a jolt', () => {
  const { h, w, run } = at(22)
  run('', 5)
  run('use', 40)
  run('use+right', 40)
  assert.ok(h.x > x(22.5) && h.x < x(25))
  const inside = h.x
  run('', 200)
  assert.ok(h.old && h.looking, 'the screen refuses to close')
  assert.ok(Math.abs(h.x - inside) < 6)
  let last = h.x
  let jolt = 0
  run('right', 160, () => {
    jolt = Math.max(jolt, Math.abs(h.x - last))
    last = h.x
    return !h.old
  })
  assert.ok(!h.old && jolt < 2)
  assert.ok(w.gear.tools.handheld.sees(h.x, h.y - 20) === false)
})

test('Where old stone stands around her, the picture is only a picture', () => {
  const { h, run } = at(101)
  run('', 30)
  const { x: before } = h
  run('use', 200)
  assert.ok(h.looking && !h.old)
  assert.equal(h.x, before, 'nothing pushes her')
  run('use+right', 60, () => h.old)
  assert.ok(h.old, 'and it is real as soon as there is room for her')
  run('use', 20)
  run('use+left', 120)
  assert.ok(h.x > x(102), 'the old stone is solid now')
})

test('A pool that came later is dry on the old page', () => {
  const { h, run } = at(90, 17)
  run('', 60)
  assert.ok(h.swimming)
  run('use', 200)
  assert.ok(h.old && !h.swimming)
  still(h)
  run('', 60)
  assert.ok(h.swimming, 'and the water is back')
})

test('Water of the old page holds her up', () => {
  const { h, run } = at(105, 17)
  run('', 60)
  still(h)
  run('use', 200)
  assert.ok(h.old && h.swimming)
  run('', 200)
  assert.ok(!h.swimming)
  still(h)
})

test('An old rope can be climbed and is gone with the screen', () => {
  const { h, run } = at(26)
  run('', 5)
  run('use', 40)
  run('use+right', 20)
  run('use+up', 100)
  assert.equal(h.hold?.kind, 'rope')
  assert.ok(h.y < y(11))
  run('', 6)
  assert.equal(h.hold, null)
  run('', 90)
  still(h)
  assert.equal(h.y, y(16))
})

test('Things of one page are only there on that page', () => {
  const { w, h, thing, run } = at(82)
  const old = thing('tape-nightwatch')
  run('right', 20, () => Math.abs(h.x - old.x) < 4)
  run('', 20)
  assert.ok(!w.found.has('tape:nightwatch'))
  assert.equal(w.gear.tools.handheld.sees(old.x, old.y - 5), false)
  run('use', 40)
  assert.ok(w.gear.tools.handheld.sees(old.x, old.y - 5))
  assert.ok(w.found.has('tape:nightwatch'))
})

test('Boxes of one page carry and stop her only there', () => {
  const kind = {
    box: (it) => ({ left: it.x - 20, right: it.x + 20, top: it.y - 30, bottom: it.y }),
  }
  for (const era of ['now', 'then']) {
    const { w, h, land, run } = at(84)
    w.add(land, { kind, era, x: x(80), y: y(16), w: 40, h: 30 })
    run('', 5)
    run(era === 'now' ? 'left' : 'use+left', 260)
    assert.ok(h.x > x(80) + 20, era + ' is solid on its page')
    const other = at(84)
    other.w.add(other.land, { kind, era, x: x(80), y: y(16), w: 40, h: 30 })
    other.run('', 5)
    other.run(era === 'then' ? 'left' : 'use+left', 260)
    assert.ok(other.h.x < x(80) - 20, era + ' is air on the other')
  }
})

test('She does not jump while she looks, and the button uses what is in the window', () => {
  const { w, h, land, run } = at(82)
  let used = 0
  const kind = { use: () => void used++, prompt: () => 'Open' }
  w.add(land, { kind, era: 'then', x: x(82), y: y(16), w: 16, h: 30 })
  run('', 5)
  assert.ok(!w.target(h))
  run('use', 40)
  run('use+jump', 30)
  assert.equal(used, 1)
  still(h)
  run('', 40)
  assert.equal(h.y, y(16), 'and no jump is left over')
})

test('A tap plays the chosen cartridge, and only who is near enough hears it', () => {
  const heard = []
  const kind = { hear: (it, w, call) => heard.push(it.name + ' ' + call.name) }
  const { g, w, h, land, run, events } = at(82)
  g.carts.add(1)
  w.add(land, { kind, id: 'near', x: x(90), y: y(16) })
  w.add(land, { kind, id: 'far', x: x(110), y: y(16) })
  run('', 5)
  run('use', 8)
  run('', 2)
  assert.deepEqual(heard, ['near tune:tide'])
  assert.ok(events.includes('play'))
  assert.ok(!h.looking && !h.old)
})

test('Up and Down change what is in the slot', () => {
  const { g, w, run } = at(82)
  for (const i of [0, 2, 4]) g.carts.add(i)
  const { chosen } = w.gear.tools.handheld
  run('', 5)
  run('use', 40)
  assert.equal(chosen(), 'tune:evergreen')
  run('use+up', 4)
  assert.equal(chosen(), 'tune:ember')
  run('use', 4)
  run('use+down', 4)
  run('use', 2)
  run('use+down', 4)
  assert.equal(chosen(), 'tune:starlight')
})

test('Sitting still with E held records the loudest sound, and a door opens to it', () => {
  const { w, h, run, thing, events } = at(68)
  run('', 5)
  const door = thing('door')
  assert.ok(door.kind.box(door))
  assert.equal(w.target(h).it.name, 'frog', 'close enough to poke it')
  run('', 10)
  run('down', 60)
  run('down+use', 60)
  assert.ok(h.recording)
  run('down+use', 240)
  assert.ok(events.includes('record'))
  assert.ok(w.found.has('recorded:croak'), [...w.found].join())
  run('right', 14)
  assert.ok(!h.recording)
  run('', 60)
  run('use', 6)
  run('', 200)
  assert.equal(door.open, 1)
  assert.ok(h.x < door.x)
  // It shuts by itself, but never on her.
  run('right', 200, () => Math.abs(h.x - door.x) < 6)
  run('', 900)
  assert.ok(door.open > 0.9)
  run('right', 60)
  run('', 200)
  assert.equal(door.open, 0)
})

test('Where nothing sounds, silence is recorded', () => {
  const { w, run } = at(110)
  run('', 5)
  run('down', 60)
  run('down+use', 500)
  assert.ok(w.found.has('recorded:silence'))
})

test('A gramophone, a flower and what the flower starts', () => {
  const { g, w, land, run, thing } = at(42, 14, { found: ['tape:errand'] })
  run('', 5)
  assert.ok(!w.on(land, 'errand'))
  // Away from the flower itself, or E would only touch it.
  run('left', 28)
  run('', 20)
  run('use', 6)
  run('', 400)
  assert.ok(w.on(land, 'errand'))
  assert.equal(thing('pump').runs, true)
  // Saved, and still open after loading.
  const again = at(45, 14, { found: keep(w).found })
  again.run('', 5)
  assert.equal(again.thing('flower').open, 1)
  assert.ok(again.w.on(again.land, 'errand'))
  assert.ok(g.wild.found.has('tape:errand'))
})

test('Shells pass a sound on, but never back', () => {
  const { w, land, run, thing } = at(60, 13)
  const shell = thing('shell')
  w.add(land, { ...shell, id: 'second', x: shell.x + 300, y: shell.y, name: undefined })
  const calls = []
  const kind = { hear: (it, _, call) => calls.push(call.by?.name ?? 'her') }
  w.add(land, { kind, id: 'ear', x: shell.x + 100, y: shell.y })
  run('', 5)
  w.call('bell', shell.x - 60, shell.y, null, 200)
  run('', 1200)
  assert.deepEqual(calls, ['her', 'shell', 'second'])
})

test('What is found stays found', () => {
  const { w, run } = at(82)
  run('', 5)
  run('use', 40)
  run('use+right', 40)
  const { found } = keep(w)
  assert.ok(found.includes('tape:nightwatch'))
  const again = at(82, 14, { found })
  assert.notEqual(again.thing('tape-nightwatch').taken, null)
})

test('One of them notices her', () => {
  const { h, run, thing } = at(111)
  const someone = thing('someone')
  run('', 5)
  run('use', 60)
  assert.equal(someone.stare, 0)
  run('use', 500, () => someone.stare > 0)
  assert.ok(someone.stare > 0)
  assert.equal(someone.way, Math.sign(h.x - someone.x))
})

test('And when she looks again, they have come closer', () => {
  const { h, run, thing } = at(114)
  const someone = thing('someone')
  run('', 5)
  run('use', 700, () => someone.stare > 0)
  run('', 10)
  const before = Math.abs(someone.x - h.x)
  run('', 200)
  assert.ok(before > 30, String(before))
  assert.ok(Math.abs(someone.x - h.x) < 28, String(someone.x - h.x))
  run('use', 40)
  assert.ok(h.old && someone.stare > 0)
  assert.equal(someone.way, Math.sign(h.x - someone.x))
})

test('What has hummed its notes leaves the next E to the console', () => {
  const { w, h, run, thing, events } = at(51, 14, { found: ['tape:tide'] })
  const face = thing('face')
  run('', 5)
  assert.equal(w.target(h)?.it.name, 'face')
  run('use', 6)
  run('', 20)
  assert.ok(!w.target(h))
  run('use', 6)
  run('', 400)
  assert.ok(events.includes('play'))
  assert.equal(face.open, 1)
})

test('Leaving things as they are, two runs are the same', () => {
  const go = () => {
    const { h, w, run } = at(7)
    run('', 10)
    run('use+right', 700)
    run('use', 8)
    run('', 300)
    return [h.x, h.y, [...w.found].sort().join()]
  }
  assert.deepEqual(go(), go())
})

test('Tunes are well formed and named like the cartridges of the old trails', () => {
  assert.deepEqual(
    cartridges,
    atlas.map((one) => one.id),
  )
  for (const [i, id] of cartridges.entries()) assert.equal(tunes[id].color, atlas[i].color)
  const seen = new Set()
  for (const [name, tune] of Object.entries(tunes)) {
    assert.ok(lengthOf('tune:' + name) >= 2 && lengthOf('tune:' + name) <= 3)
    assert.ok(notesOf('tune:' + name).every((note) => note.long > 0))
    assert.ok(tune.mark.length === 7 && tune.mark.every((row) => /^[.#]{7}$/.test(row)), name)
    seen.add(Object.entries(tune.notes).join())
  }
  assert.equal(seen.size, Object.keys(tunes).length)
  assert.ok(markOf('croak').every((row) => row.length === 7))
  assert.notDeepEqual(markOf('croak'), markOf('bell'))
})

test('With reduced motion everything still works', () => {
  const { g, h, run, thing } = at(40, 14, { found: ['tape:errand'] })
  g.world.reduced = true
  run('', 5)
  run('use', 40)
  assert.ok(h.old)
  run('', 30)
  assert.ok(!h.old && !h.looking)
  run('use', 6)
  run('', 400)
  assert.equal(thing('flower').open, 1)
})

test('The tune of the barrel, turned the other way, is the same one from its end', () => {
  const there = notesOf('tune:clockwork/tune')
  const back = notesOf('tune:clockwork/tune-back')
  const long = lengthOf('tune:clockwork/tune')
  const mirrored = there.map((one) => [long - one.at - one.long, one.long, one.key]).reverse()
  const near = (a, b) => a.every((v, n) => Math.abs(v - b[n]) < 1e-9)
  assert.equal(back.length, there.length)
  back.forEach((one, n) => assert.ok(near([one.at, one.long, one.key], mirrored[n]), 'note ' + n))
  const turned = markOf('tune:clockwork/tune').map((row) => [...row].reverse().join(''))
  assert.deepEqual(markOf('tune:clockwork/tune-back'), turned)
})

test('What is painted into its window is told that it is seen in there, and only then', () => {
  const data = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
  const ctx = new Proxy(
    { getImageData: (x, y, w, h) => data(w, h), createImageData: data },
    { get: (own, name) => own[name] ?? (() => {}), set: () => true },
  )
  const before = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  const seen = []
  const it = { kind: { paint: (one, b, w) => seen.push(w.inHandheld) }, x: 40, y: 40, w: 10, h: 10 }
  const w = {
    lands: new Map(),
    awake: [it],
    here: () => true,
    covered: () => false,
    poolsOf: () => [],
    bits: { paint() {} },
    reduced: true,
  }
  try {
    oldPage().paint(ctx, w, { x: 0, y: 0, ...screen }, 0)
  } finally {
    globalThis.document = before
  }
  assert.deepEqual(seen, [true])
  assert.equal(w.inHandheld, false)
})
