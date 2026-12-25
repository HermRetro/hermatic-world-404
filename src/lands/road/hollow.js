import { clamp } from '@hermretro/hermatic-engine/core/math'
import { boards, crates, gate, lift, plate, pool } from '../../trails/regions/lantern-hollow.js'
import { tumble } from '../kit/parts/loads/tumble.js'

// The old machinery of Lantern Hollow: something to ride, push, break and swim
// in. The cave draws all of it from `machines` and `discoveries` of the game,
// so nothing here has a picture of its own.
const car = {
  start(it, w) {
    it.y = w.game.machines[it.name].y
  },
  box: (it) => ({
    left: lift.left,
    right: lift.right,
    top: Math.round(it.y),
    bottom: Math.round(it.y) + 7,
  }),
  step(it, w, dt) {
    const car = w.game.machines[it.name]
    const y = car.y + clamp(car.target - car.y, -115 * dt, 115 * dt)
    if (y !== car.y && w.glide(it, it.x, y)) car.y = y
  },
}

// Shut until it is broken, or until the plate on the floor is held down.
const barrier = {
  box: ({ x, y, w, h, opens }, { game }) =>
    game.discoveries.has(opens) ? null : { left: x - w / 2, right: x + w / 2, top: y - h, bottom: y },
}

const latched = (it, w) => !!it.plate && w.game.discoveries.has(it.plate)

// She leans into it and walks on. Nothing may leave the floor its work lies on.
function pushed(it, h) {
  const gap = Math.abs(it.x - h.x) - it.w / 2 - 8
  const ahead = Math.sign(it.x - h.x)
  if (gap < -1 || gap > 2 || h.y <= it.y - it.h || h.y - 34 >= it.y) return 0
  if (!(h.ground || h.swimming) || ahead * (h.vx || h.against) <= 0) return 0
  return (ahead > 0 ? it.x < it.to : it.x > it.from) ? ahead : 0
}

const crate = {
  start(it, w) {
    const { x, y } = w.game.machines[it.name]
    Object.assign(it, { x, y, vx: 0, vy: 0, under: null })
  },
  floats: true,
  box: (it) => ({ left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y }),
  step(it, w, dt) {
    if (latched(it, w)) return
    it.vx = 90 * pushed(it, w.hero)
    tumble(it, w, dt)
    if (it.plate && it.under && Math.abs(it.x - it.goal) < 17) {
      w.glide(it, it.goal, it.y)
      w.game.discoveries.add(it.plate)
      w.noise('plate', it.x, it.y)
    }
    Object.assign(w.game.machines[it.name], { x: it.x, y: it.y })
  },
}

const water = {
  paintsWater: true,
  pool: () => ({ left: pool.left, right: pool.right, top: pool.top, bottom: pool.bottom }),
}

const across = ({ left, right, top, bottom }) => ({
  x: (left + right) / 2,
  y: bottom,
  w: right - left,
  h: bottom - top,
})

export const machinery = [
  { kind: car, id: lift.id, ...across(lift), y: lift.top, h: 7 },
  { kind: barrier, id: boards.id, opens: boards.id, ...across(boards) },
  { kind: barrier, id: 'hollow:gate', opens: gate.signal, ...across(gate) },
  { kind: water, id: pool.id, ...across(pool) },
  ...crates.map(({ id, x, y, half, height, weight, left, right, plate: sluice }) => ({
    kind: crate,
    id,
    x,
    y,
    w: 2 * half,
    h: height,
    weight,
    from: left,
    to: right,
    plate: sluice,
    goal: (plate.left + plate.right) / 2,
  })),
]
