import { shiftX, shiftY } from '../../kit/body.js'
import { act } from '../../kit/stance.js'
import { wet } from './line.js'
import { across, floorOf, surface } from './sides.js'

// The best ride of the land. She takes hold of the fin of the whale, it goes down once along the gravel with her,
// comes up through the skin of the sea and breathes out. For one breath she stands on that, just under the vault.
const R = Math.round
const S = Math.sin
const fin = { along: -26, up: 34 }
const speed = 90
const breath = 1.9
// Over the arch of the owl it stays up.
const arch = [across(74), across(106)]

const hall = (it) => it.place === 'hall' && it.leg === null && !it.arriving

const finOf = (whale) => [whale.x + fin.along * whale.dir, whale.y - fin.up]

const ease = (now, goal, most) => now + Math.max(-most, Math.min(most, goal - now))

function follows(w, h, x, y, dt) {
  const far = 420 * dt
  shiftX(w, h, Math.max(-far, Math.min(far, x - h.x)))
  shiftY(w, h, Math.max(-far, Math.min(far, y - h.y)))
  return Math.hypot(x - h.x, y - h.y) < 46
}

/** Down along the gravel and up again, by the seconds since she took hold. */
function depth(whale, age) {
  if (age < 4) return floorOf(whale.x > arch[0] && whale.x < arch[1] ? 17 : 32)
  return surface + 34
}

function carry(it, w, h, input, dt) {
  const { whale } = it
  it.age += dt
  h.vx = h.vy = 0
  h.ground = null
  h.dir = whale.dir
  if (it.blows === null) {
    const { from, to } = whale.bounds
    if (whale.x > to) whale.dir = -1
    if (whale.x < from) whale.dir = 1
    whale.speed = ease(whale.speed, speed, 90 * dt)
    whale.x += whale.dir * whale.speed * dt
    whale.wave += dt * 1.6
    const goal = depth(whale, it.age)
    whale.y = ease(whale.y, goal, (it.age < 4 ? 130 : 190) * dt)
    // It turns faster than she can: she slides over its back to the other side.
    it.along = ease(it.along, fin.along * whale.dir, 160 * dt)
    const held = follows(w, h, whale.x + it.along, whale.y - fin.up, dt)
    if (input.jump || input.drop || !held) return leave(it, h)
    if (it.age > 4 && Math.abs(whale.y - goal) < 1) blow(it, w)
    return
  }
  it.blows += dt
  const u = Math.min(1, it.blows / breath)
  const up = u < 0.2 ? u / 0.2 : u > 0.85 ? (1 - u) / 0.15 : 1
  const x = whale.x + it.along
  const y = surface - 4 - (it.high + (w.reduced ? 0 : 3 * S(it.blows * 14))) * up
  follows(w, h, x, y, dt)
  if (w.ticks % 3 === 0 && !w.reduced)
    w.puff({
      x,
      y: surface - 6,
      vy: -190 * up,
      spread: 46,
      wide: 9,
      count: 3,
      gravity: 300,
      size: 2,
      colors: ['#ffffff', '#d5f2dc', '#8fd6c4'],
    })
  if (u === 1 || input.jump) leave(it, h)
}

function blow(it, w) {
  const h = w.hero
  it.blows = 0
  // As high as the vault allows, and it is higher in some places than in others.
  const x = it.whale.x + it.along
  let high = 0
  while (high < 44 && !w.plane.filled(R(x), surface - 44 - high, surface - 4)) high += 2
  it.high = high
  w.noise('splash', x, surface, { size: 2 })
  w.noise('whale', x, surface, { range: 900 })
  act(h, 'startle')
  w.found.add('seam/spout')
}

function leave(it, h) {
  it.whale.ridden = false
  it.whale = it.blows = null
  h.hold = null
  h.swimming = true
}

const kind = {
  always: true,
  layer: 5,
  start(it) {
    it.whale = it.blows = null
  },
  step(it, w) {
    const { whales } = it.land.state
    if (it.whale && w.hero.hold?.kind !== 'whale') {
      it.whale.ridden = false
      it.whale = it.blows = null
    }
    const near = it.whale ?? whales?.find((one) => w.on(it.land, one.sets) && hall(one))
    it.near = near ?? null
    if (near) [it.x, it.y] = finOf(near).map((one, n) => one + n * 10)
  },
  prompt: (it, w) => (it.near && !it.whale && w.hero.swimming && !w.hero.hold ? 'Hold on' : null),
  use(it, w, h) {
    it.whale = it.near
    it.whale.ridden = true
    it.age = 0
    it.along = fin.along * it.whale.dir
    it.blows = null
    h.hold = {
      kind: 'whale',
      stance: 'hang',
      prompt: () => 'Let go',
      step: (her, input, dt) => carry(it, w, her, input, dt),
    }
    w.noise('whale', it.x, it.y, { range: 900 })
    return 'operate'
  },
  // What she stands on up there.
  paint(it, { d }, w, t) {
    if (it.blows === null || !it.whale) return
    const top = R(w.hero.y) + 2
    const x = R(it.whale.x + it.along)
    for (let y = surface; y > top; y--) {
      const half = 4 + R(1.5 * S(y * 0.3 + t * 20)) + R((surface - y) * 0.08)
      d('#8fd6c4', x - half, y, 2 * half + 1)
      d('#ffffff', x - half + 2, y, half)
    }
    d('#ffffff', x - 14, top - 1, 29, 3)
    d('#d5f2dc', x - 10, top - 3, 21, 2)
  },
}

/** Goes with whichever whale is in the hall. */
export const spout = () => ({
  kind,
  id: 'spout',
  page: wet,
  x: 16,
  y: 0,
  w: 60,
  h: 30,
  reach: 26,
  free: true,
})
