import { cornice, lamp } from './storey.js'

const R = Math.round
const [ink, dark, face, light] = ['#2a2440', '#7e6258', '#b8926f', '#ffe3a3']

/** The dining room from outside: its cornice, two lamps that never went out, and a balcony where the bridge was. */
export function table(it, b) {
  const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
  const { t } = it.land.kept
  cornice(b, x, y, it.w)
  lamp(b, x + 5 * 16 + 8, y + 16, 34, t)
  lamp(b, x + 11 * 16, y + 16, 22, t)
  // The sill of the western door, a stone longer than it needs to be.
  b.d(ink, x - 8, y + it.h - 16, 9, 7)
  b.d(face, x - 7, y + it.h - 15, 8, 5)
  b.d(light, x - 7, y + it.h - 16, 8, 1)
  b.d(dark, x - 4, y + it.h - 9, 4, 4)
}
