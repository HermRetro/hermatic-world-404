import { at } from '../kit/place.js'
import { lamp } from '../kit/parts/lamps/lamp.js'

// Every light belongs to somebody: storm lamps to the ways, paper ones to rooms, jars to stalls and moss to nobody.
// A jar on a cord taps its hook once when the wind takes it.
function hanging(options) {
  const light = lamp({ hang: true, ...options })
  const swing = light.kind.step
  light.kind.step = (it, w, dt) => {
    swing(it, w, dt)
    const pull = Math.abs(it.air)
    if (pull < 1) it.taut = false
    if (pull < 1.15 || it.taut) return
    it.taut = true
    w.noise(it.look === 'jar' ? 'glass' : 'paper', it.x, it.y, { range: 180, volume: 0.28 })
  }
  return light
}

const jar = (col, row, more = {}) => at(col, row, hanging({ look: 'paper', ...more }))
const glass = (col, row, more = {}) => at(col, row, hanging({ look: 'jar', radius: 52, ...more }))
const moss = (col, row, dx = 0) => at(col, row, lamp({ look: 'moss', dx }))
const storm = (col, row, more = {}) => at(col, row, lamp({ look: 'storm', ...more }))

export const lights = [
  storm(166, 35),
  storm(13, 4),
  jar(191, 25, { cord: 14 }),
  jar(192, 51, { cord: 10 }),
  storm(104, 29),
  jar(101, 15, { cord: 8 }),
  storm(136, 29),
  jar(111, 62, { cord: 8 }),
  // Jars at the stalls, and one that Hob forgets every evening.
  glass(141, 28, { cord: 10, dx: 4 }),
  glass(99, 40, { cord: 3 }),
  glass(97, 51, { cord: 12, dx: -8 }),
  glass(142, 51, { cord: 12 }),
  glass(31, 2, { cord: 8 }),
  at(28, 70, lamp({ look: 'candle' })),
  // Up the inside of Old Hollow, every now and then a shelf that shines.
  moss(48, 71),
  moss(54, 62),
  moss(48, 53),
  moss(54, 44),
  moss(54, 38),
  moss(48, 17),
  at(20, 77, lamp({ look: 'candle' })),
  moss(35, 6),
].flat()
