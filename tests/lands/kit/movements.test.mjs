import assert from 'node:assert/strict'
import test from 'node:test'
import { lifting } from '../../../src/character/acts.js'
import { stand } from '../../../src/character/stances.js'
import { feet } from '../../../src/lands/sound/feet.js'
import { hands } from '../../../src/lands/sound/hands.js'
import { open } from '../../helpers/land.mjs'
import workshop from '../benches/hands.js'
import machines from '../benches/machines.js'
import rides from '../benches/rides.js'

function listen(w = {}) {
  const h = { x: 0, y: 0, vx: 0, vy: 0, dir: 1, ground: true }
  const heard = []
  const walk = feet((name, loud, { act }) => heard.push(act))
  const frame = (more, dt = 1 / 60) => {
    Object.assign(h, more)
    walk(w, h, 'dirt', null, dt)
    return heard.splice(0)
  }
  frame({})
  return { h, frame }
}

test('Each hand takes hold at its own height, even on a moving rope', () => {
  const { frame } = listen()
  const hold = { kind: 'rope', thing: {}, top: 0 }
  assert.deepEqual(frame({ hold, ground: null, y: 52 }), ['grip'])
  hold.top = 6
  assert.deepEqual(frame({ y: 58 }), [])
  assert.deepEqual(frame({ y: 57 }), ['grip'])
  assert.deepEqual(frame({ y: 57 }), [])
  assert.deepEqual(frame({ y: 34 }), [])
  assert.deepEqual(frame({ y: 33 }), ['grip'])
  assert.deepEqual(frame({ hold: { kind: 'cord' } }), ['grip'])
  assert.deepEqual(frame({ y: 65 }), [])
  assert.deepEqual(frame({ hold: { kind: 'cable' } }), ['grip'])
  assert.deepEqual(frame({ y: 20 }), [])
})

test('She lets the rope or pole run through her hands, but steps down a ladder', () => {
  for (const kind of ['rope', 'pole', 'ladder']) {
    const { frame } = listen({ plane: { boards: () => kind === 'ladder' } })
    const by = kind === 'pole' ? { ride: { phase: 'go', stance: 'climb' } } : { hold: { kind: 'rope' } }
    assert.deepEqual(frame({ ...by, ground: null }), ['grip'])
    const heard = []
    for (let i = 1; i <= 20; i++) {
      const sounds = frame({ y: i * 2 })
      if (i >= 9) heard.push(...sounds)
    }
    assert.deepEqual(heard, [kind === 'ladder' ? 'grip' : 'slideDown'])
    assert.deepEqual(frame({}, 0.3), [])
  }
})

test('A ride has weight only when the hop ends', () => {
  const { frame } = listen()
  const ride = { phase: 'in', stance: 'sit' }
  assert.deepEqual(frame({ ride, ground: null }), [])
  ride.phase = 'go'
  assert.deepEqual(frame({}), ['land'])
  assert.deepEqual(frame({}), [])
  ride.phase = 'out'
  assert.deepEqual(frame({}), [])
  assert.deepEqual(frame({ ride: null, ground: true }), ['land'])
  assert.deepEqual(frame({}), [])
})

test('One pull after the glide, one dive, one shake on the bank', () => {
  const { frame } = listen()
  frame({ ground: null, swimming: true })
  for (let lap = 0; lap < 2; lap++) {
    for (let n = 1; n <= 32; n++) assert.deepEqual(frame({ vx: 120 }, 1 / 30), n === 9 ? ['swim'] : [])
  }
  assert.deepEqual(frame({ vx: 0, vy: 96 }), ['dive'])
  assert.deepEqual(frame({ vy: 120 }, 0.5), [])
  assert.deepEqual(frame({ vy: -120 }), [])
  assert.deepEqual(frame({ swimming: false, ground: true, vy: 0, vx: 88 }), ['land'])
  assert.deepEqual(frame({ vx: 0 }), ['drips'])
  assert.deepEqual(frame({}), [])
})

test('Sitting, braking after a run and slipping each sound once', () => {
  const { frame, h } = listen()
  assert.deepEqual(frame({ low: true, sit: 0.59 }), [])
  assert.deepEqual(frame({ sit: 0.62 }), ['sit'])
  assert.deepEqual(frame({ sit: 1 }), [])
  for (let n = 0; n < 22; n++) frame({ low: false, x: h.x + 3, vx: 180 })
  assert.deepEqual(frame({ x: h.x + 1, vx: 102 }), ['stop'])
  assert.deepEqual(frame({ vx: 0 }), [])
  const ice = listen({ grip: () => 0.15 })
  ice.frame({ vx: 150 })
  assert.deepEqual(ice.frame({ vx: 148 }, 0.04), [])
  assert.deepEqual(ice.frame({ vx: 140 }, 0.04), ['slip'])
  assert.deepEqual(ice.frame({ vx: 100 }, 0.14), [])
})

test('Her hair catches the load when the picture gives it up, the floor when its slide ends', () => {
  const [x, y] = workshop.at
  const { w, h, run, events } = open(workshop, { x: x + 72, y: y + 240 })
  const heard = []
  const handle = hands((name) => heard.push(name))
  const frame = (key = '') => {
    run(key)
    handle(w, h, w.time, events.pop(), w.noises, true)
    w.noises.length = 0
    return heard.splice(0)
  }
  frame()
  assert.deepEqual(frame('use'), ['lift'])
  const it = w.carried
  const start = w.time
  const clip = lifting([-6, 34], it.weight)
  let caught = false
  for (let i = 0; i < 65; i++) {
    const heard = frame()
    const arrived = !clip.over(stand(), (w.time - start) / clip.time).load
    assert.deepEqual(heard, arrived && !caught ? ['catch'] : [])
    caught = arrived
  }
  assert.ok(caught)
  assert.deepEqual(frame('use'), [])
  assert.ok(it.slide)
  for (let i = 0; i < 35; i++) {
    const sliding = !!it.slide
    const heard = frame()
    assert.deepEqual(heard, sliding && !it.slide ? ['drop'] : [])
  }
  assert.ok(!it.slide)
})

test('Throwing early cancels the catch, drawing a tool sounds only once', () => {
  const heard = []
  const handle = hands((name) => heard.push(name))
  const umbrella = { open: 0 }
  const w = { carried: {}, gear: { tools: { umbrella } } }
  const h = { x: 0, y: 0 }
  const frame = (time, event, noises = []) => handle(w, h, time, event, noises, true)
  frame(0, 'lift')
  w.carried = null
  frame(0.1, 'throw')
  umbrella.open = 0.1
  frame(0.2)
  umbrella.open = 1
  frame(0.4)
  h.looking = true
  frame(1)
  frame(2)
  h.looking = false
  frame(3, 'operate', [{ sound: 'creak' }])
  h.recording = true
  frame(4)
  frame(5)
  assert.deepEqual(heard, ['lift', 'throw', 'umbrella', 'handheld', 'handheld'])
})

test('The valve answers when the hands exchange places', () => {
  const [x, y] = machines.at
  const { w, h, run, thing } = open(machines, { x: x + 52 * 16 + 8, y: y + 240 })
  run('use')
  const valve = thing('valve')
  const span = () => {
    const [a, b] = h.hold.hands(h)
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  let changes = 0
  run('use', 120, () => {
    const clicks = w.noises.splice(0).filter((one) => one.sound === 'ratchet' && one.x === valve.x)
    if (clicks.length) {
      changes++
      assert.equal(clicks.length, 1)
      assert.ok(span() > 8, 'one hand reaches the end as the other takes hold')
    }
    return false
  })
  assert.ok(changes >= 6)
})

test('The cart handle comes against her palms at either end of the stroke', () => {
  const [x, y] = rides.at
  const { w, h, thing } = open(rides, { x: x + 40, y: y + 208 })
  const cart = thing('cart')
  cart.trip = { stance: 'crank' }
  cart.hung = cart.low = []
  const pump = (travel, keys = {}) => {
    cart.travel = travel
    cart.art.aboard(cart, w, h, keys)
    return w.noises.splice(0).filter((one) => one.sound === 'grip').length
  }
  assert.equal(pump(0), 0)
  assert.equal(pump(34), 0)
  assert.equal(pump(35), 1)
  assert.equal(pump(36), 0)
  assert.equal(pump(105), 1)
  assert.equal(pump(175, { down: true }), 0)
  assert.equal(pump(176), 0)
})
