import { integrate, sweep, heroSize, terminalSpeed } from '@hermretro/hermatic-engine/physics/collision'
import { traverse } from '@hermretro/hermatic-engine/physics/traverse'
import { clamp } from '@hermretro/hermatic-engine/core/math'

const step = 1 / 120
const banks = { left: 394, right: 1036 }
const channel = { left: 444, right: 986 }
const limits = (zone) => (zone.ride === 'boat' ? channel : banks)
export const berth = (zone, x) => clamp(x, limits(zone).left, limits(zone).right)
const water = { top: 145 }
const bounds = { left: 14, right: 1426 }
export const anchor = { anchorX: 720, anchorY: 93, length: 141, grip: 32 }
export const updraft = { left: 530, right: 935 }
export const crossing = (zone) => zone.ride === 'boat' || zone.ride === 'train'

export function onFoot(zone, x, dir = 1) {
  const y = zone.ground(x)
  return {
    x,
    y,
    dir,
    ground: zone.terrain,
    lastFloor: y,
    vx: 0,
    vy: 0,
    landing: 0,
    buffer: 0,
    swimming: false,
  }
}
export function board(a, x) {
  a.coasting = false
  a.ride = a.zone.ride
  a.hero = onFoot(a.zone, berth(a.zone, x), x >= banks.right ? -1 : 1)
  const h = a.hero
  if (a.ride === 'glider') {
    h.vx = 185
    h.vy = -124
    h.ground = null
  }
  if (a.ride === 'rope') h.vx = 204
  if (a.ride === 'train') h.y -= 10
  if (a.ride === 'boat') h.y -= 6
}
export function canLand(a) {
  const range = limits(a.zone)
  return !crossing(a.zone) || a.hero.x <= range.left + 10 || a.hero.x >= range.right - 10
}
export function land(a) {
  const h = a.hero
  if (crossing(a.zone)) a.hero = onFoot(a.zone, h.x < 720 ? banks.left : banks.right, h.dir)
  else {
    h.ground = null
    a.coasting = true
    h.vy = Math.min(h.vy, a.ride === 'rope' ? -146 : 0)
  }
  a.ride = ''
}
export function move(a, input, ticks) {
  const { hero: h, zone, ride } = a
  if (!ride) {
    if (a.coasting) {
      // Carry the launch velocity until touchdown. Opposite input brakes in air.
      const steer = Number(!!input.right) - Number(!!input.left)
      if (steer) h.dir = steer
      h.vx = clamp(h.vx * 0.997 + steer * step * 270, -360, 360)
      h.vy = Math.min(terminalSpeed, h.vy + 960 * step)
      const dx = clamp(h.x + h.vx * step, bounds.left, bounds.right) - h.x
      if (sweep(h, heroSize, dx, h.vy * step, zone.geometry)) {
        a.coasting = false
        h.landing = 0.08
        h.lastFloor = h.y
      }
      return
    }
    const diving = zone.id === 'drowned'
    const bank = crossing(zone)
      ? h.x < 720
        ? { left: 14, right: banks.left }
        : { left: banks.right, right: 1426 }
      : bounds
    h.swimming = diving && h.y >= water.top + 5
    // Weighted boots keep a stationary diver on the seabed until they swim up.
    const grounded = h.swimming && h.ground && !input.held && !input.jump && !input.up
    integrate(
      h,
      grounded ? { ...input, down: true } : input,
      step,
      zone.geometry,
      bank,
      h.swimming ? water : null,
    )
    return
  }
  const drive = Number(!!input.right) - Number(!!input.left)
  const brake = Number(!!input.down)
  const controls = {
    drive,
    brake,
    ...limits(zone),
    ...anchor,
    surfaceY: 233 + Math.sin(ticks / 63) * 1.8,
    windX: 0,
    pitch: input.held || input.up ? 1 : 0,
    windY: h.x > updraft.left && h.x < updraft.right ? -124 : 0,
  }
  if (ride === 'rope') {
    // The body origin is at her feet. Constrain the knot at her hands,
    // keeping the visible rope at its actual length through a whole arc.
    controls.anchorY += anchor.grip
    // She runs out of leverage near the canopy. Ease off the pump as
    // kinetic and potential energy approach a full swing. Leave gravity
    // and steering back towards the centre alone.
    const height = controls.anchorY + anchor.length - h.y
    const rise = height + (h.vx * h.vx + h.vy * h.vy) / (2 * 960)
    if (h.vx * drive > 0) controls.drive *= clamp((106 - rise) / 30, 0, 1)
  }
  if (ride === 'glider' && input.down) {
    controls.brake = 0
    controls.pitch = -1
  }
  Object.assign(h, traverse(ride, h, controls))
  if (Math.abs(h.vx) > 1) h.dir = Math.sign(h.vx)
  if (ride === 'rope' && h.y > zone.ground(h.x)) {
    // Let go at the lip rather than carrying the rider inside the bank.
    a.hero = onFoot(zone, h.x, h.dir)
    a.ride = ''
  }
  if (ride === 'glider') {
    if (a.canopy && !input.down) h.vy = Math.min(h.vy, 28)
    h.x = clamp(h.x, bounds.left, bounds.right)
    if (h.y < 88) {
      h.y = 88
      h.vy = 0
    }
    if (h.y >= zone.ground(h.x)) {
      a.hero = onFoot(zone, h.x, h.dir)
      a.ride = ''
    }
  }
}
