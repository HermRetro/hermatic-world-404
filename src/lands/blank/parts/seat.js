// The hole of the Nought is exactly as large as she is. Whoever sits in it at the hour when the moon stands
// behind it throws a ring down on the lake between the trees, and in the ring is a second one, small and warm:
// somebody down there has a lantern.
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { across, down } from '../look/places.js'

/** The hole, and the small lake far below it. */
const hole = { left: across(21) - 4, right: across(24) + 4, floor: down(36) }
const lake = { x: across(20) + 2, y: down(44) - 6 }
const [patience, listens] = [2.5, 6]
const tune = [0, 2, 4, 3, 2]

const night = (w) => {
  const hour = w.hour()
  return hour >= 21.5 || hour < 3
}
const seated = (h) =>
  h.sit > patience && h.x > hole.left && h.x < hole.right && Math.abs(h.y - hole.floor) < 6

const kind = {
  always: true,
  layer: -9,
  start(it, w) {
    Object.assign(it, { shown: 0, sung: 0, at: 0, warm: w.kept(it) ? 1 : 0 })
  },
  step(it, w, dt) {
    const h = w.hero
    const sits = night(w) && seated(h)
    const there = night(w) && (sits || w.kept(it))
    const goal = there ? 1 : 0
    it.shown = w.reduced ? goal : Math.max(0, Math.min(1, it.shown + (there ? dt / 2 : -dt)))
    it.at = sits ? it.at + dt : 0
    if (!sits) return void (it.sung = 0)
    it.warm = Math.min(1, it.warm + dt / 2)
    if (it.warm === 1 && !w.kept(it)) {
      w.keep(it)
      w.set(it.land, 'seat', true, true)
      w.noise('gleam-light', lake.x, lake.y, { range: 700 })
      w.event ??= 'found'
    }
    // Whoever is down there hums. It is only heard from here, and only once for each time she sits down.
    if (it.sung >= tune.length || it.at < listens + it.sung * 0.7) return
    const pitch = 1 + tune[it.sung++] * 0.12
    w.noise('glass-chime', lake.x, lake.y, { range: 700, volume: 0.35, pitch })
  },
  paint(it, b, w, t) {
    if (!it.shown) return
    const { x, y } = lake
    const row = (tone, v, half) => b.d(tone, x - half, y + v, 2 * half, 1)
    const across = (v, wide, tall) => Math.round(wide * Math.sqrt(Math.max(0, 1 - (v / tall) ** 2)))
    // The pines round it stand a little darker than the rest of the night.
    for (let u = -24; u <= 24; u += 6) {
      const tall = 7 + ((u * 5 + 90) % 7)
      for (let v = 0; v < tall; v++)
        b.d('#0b1030', x + u - (v >> 2), y - 5 - tall + v, 1 + 2 * (v >> 2), 1)
    }
    for (let v = -6; v <= 6; v++) row(v < -3 ? '#28457c' : '#1d2f60', v, across(v, 22, 6.6))
    if (it.shown < 0.5) return
    const sway = w.reduced ? 0 : Math.round(Math.sin(t * 1.1))
    for (let v = -4; v <= 4; v++) {
      const [out, into] = [across(v, 14, 4.6), across(v, 9, 2.7)]
      for (const side of [-1, 1])
        b.d(
          '#fff3bb',
          side > 0 ? x + into + (v % 2 ? sway : 0) : x - out + (v % 2 ? sway : 0),
          y + v,
          out - into,
          1,
        )
    }
    if (it.warm < 0.6) return
    b.d('#ffbf73', x - 3, y - 1, 6, 3)
    b.d('#1d2f60', x - 1, y, 2, 1)
    emit(b.ctx, x, y, 26, '#ffcc87', 0.6)
  },
}

export const seat = at(22, 35, { kind, id: 'seat', free: true, w: 48, h: 190, dy: 160 })
