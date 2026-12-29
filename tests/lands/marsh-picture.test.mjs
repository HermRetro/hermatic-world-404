import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'

// What the painter of the marsh has set down: who is out there, and what answers to somebody who stands still.

const [left, top] = [-8400, -316]
const seconds = (n) => Math.round(n * 120)

function stand(col, row, { sky = 'clear', hour = 12, ...more } = {}) {
  const world = open('marsh', { x: left + col * 16 + 8, y: top + row * 16, ...more })
  world.w.sky.setHour(hour)
  world.w.sky.setWeather(sky, 900)
  return { ...world, wait: (n) => world.run('', seconds(n)) }
}

/** The same with one of those behind the land called at once, and all others kept away. */
function stage(col, row, name, more = {}) {
  const game = stand(col, row, more)
  const { far, close } = game.land.state.behind
  const cast = [...far, ...close]
  for (const it of cast) {
    if (!it.comes) continue
    it.comes =
      it.name === name ? { ...it.comes, after: 0, chance: 1 } : { when: 'nobody ever sets this' }
  }
  return { ...game, it: cast.find((one) => one.name === name) }
}

test('Two trees on the flats lift their head for somebody who sits, and lie down again when she goes', () => {
  const { it, run, wait } = stage(118, 28, 'stag')
  wait(20)
  assert.ok(!it.here, 'nobody has sat down')
  assert.ok(run('down', seconds(16), () => it.here && it.up > 0.9))
  run('right', seconds(0.4))
  assert.ok(run('', seconds(12), () => !it.here && it.up === 0))
})

test('In every second fog something wades past, and it bows when all is quiet', () => {
  const { it, land, run, wait } = stage(84, 28, 'wader', { sky: 'fog' })
  assert.ok(run('', seconds(40), () => it.here))
  assert.equal(land.state.fogs, 1)
  assert.ok(run('down', seconds(40), () => it.bow > 0.9))
  assert.equal(it.speed, 0)
  wait(1)
  assert.equal(land.state.waded, 1, 'once in this fog')
})

test('The people with umbrellas tip theirs when she puts hers up', () => {
  const { it, run } = stage(50, 28, 'umbrellas', { sky: 'rain', gear: ['umbrella'] })
  assert.ok(run('', seconds(30), () => it.here))
  assert.equal(it.tip, 0)
  assert.ok(run('up', seconds(3), () => it.tip > 0.4))
})

test('An island drifts by at night, and goes under when somebody makes a noise', () => {
  const { it, run, w, h } = stage(200, 28, 'island', { hour: 23 })
  assert.ok(run('', seconds(20), () => it.here))
  w.call('bell', h.x, h.y - 20, null, 900)
  assert.ok(run('', seconds(4), () => it.sunk > 0.1))
  assert.ok(run('', seconds(20), () => !it.here))
})

test('Whoever knocks at the round window makes somebody on the boards stop', () => {
  const { thing, w, wait } = stand(98, 17, { kept: { house: true } })
  const window = thing('round-window')
  wait(1)
  assert.ok(w.here(window))
  window.kind.use(window, w)
  const { walked } = window
  wait(1)
  assert.equal(window.walked, walked)
  wait(3)
  assert.ok(window.walked !== walked)
})

test('Nine hulls in the yard hold nine different notes', () => {
  const { thing, w, wait } = stand(272, 28)
  const notes = []
  for (let n = 1; n <= 9; n++) {
    const hull = thing('hull-' + n)
    w.noises.length = 0
    hull.kind.use(hull, w)
    notes.push(w.noises.findLast(({ sound }) => sound === 'creak').note)
    wait(1.5)
  }
  assert.equal(new Set(notes).size, 9)
})

test('One light per column of roof. They look up once when she sits down with them', () => {
  const { thing, run, wait } = stand(257, 51)
  const home = thing('sleepers')
  wait(2)
  assert.equal(home.home.length, 14)
  for(const [i, light] of home.home.entries()){
    if (i>0) assert.ok(light.x - home.home[i-1].x >= 12, 'separate beds')
  }
  assert.equal(home.sat, 0)
  run('down', seconds(2))
  assert.ok(home.sat > 0.5)
})

test('Everybody who comes now and then has a place to come to', () => {
  const { far, close } = stand(60, 28).land.state.behind
  const lost = [...far, ...close].filter(
    (it) => it.comes && !it.areas && !it.anywhere && it.x === undefined,
  )
  assert.deepEqual(
    lost.map((it) => it.name),
    [],
  )
})

test('One bar goes quiet before Stilt plants her foot in the mud', () => {
  const { w, run, land } = stand(187, 28, { sky: 'fog' })
  const silent = () => land.def.sound.silent(w, land)
  assert.ok(run('down', seconds(12), silent))
  const began = w.time
  const step = () => w.noises.some((n) => n.sound === 'land' && n.material === 'mud' && n.weight === 2)
  assert.ok(
    run('down', seconds(6), () => {
      if (!silent()) return true
      w.noises.length = 0
      return false
    }),
  )
  assert.ok(Math.abs(w.time - began - w.barLong) < 0.03)
  assert.ok(step() || run('down', 6, step))
})

test('The bell on the lake bed answers once through the water', () => {
  const { w, run } = stand(169, 28)
  let bells = 0
  run('down', seconds(5), () => {
    bells += w.noises.filter((n) => n.sound === 'behind:bell').length
    w.noises.length = 0
    return false
  })
  assert.equal(bells, 1)
})
