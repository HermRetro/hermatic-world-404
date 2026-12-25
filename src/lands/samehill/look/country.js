import { hull, limb } from '../../kit/behind/marks.js'

// What still stands out of the sea of fog, as far away as one can see: a wheel, a house on stilts, a mast,
// trees that are too tall. It goes by, very slowly, and nobody says which of the two is moving.
const R = Math.round
const period = 1920
// Everything goes down into the fog as far as somebody high up can see.
const deep = 90

export function country({ tone, shade, light }) {
  /** @type {[number, (b: any, x: number) => void][]} */
  const things = [
    [90, wheel],
    [360, pines],
    [640, stilts],
    [905, mast],
    [1130, coast],
    [1450, pines],
    [1700, viaduct],
  ]
  return {
    period,
    up: 110,
    down: deep,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      for (const [x, draw] of things) {
        draw(b, x)
        yield
      }
    },
  }

  function wheel(b, x) {
    const [y, r] = [-48, 40]
    for (let n = 0; n < 16; n++) {
      const a = (n * Math.PI) / 8 + 0.2
      const [u, v] = [Math.cos(a), Math.sin(a)]
      if (n % 2) b.line(tone, x, y, x + r * u, y + r * v)
      b.d(shade, x + r * u - 3, y + r * v - 1, 6, 6)
    }
    for (let a = 0; a < 6.28; a += 0.02)
      for (const k of [r, r - 5]) b.d(tone, x + k * Math.cos(a), y + k * Math.sin(a), 2, 2)
    for (const u of [-24, 24]) b.line(shade, x, y, x + u * 1.8, deep, 3)
    b.d(light, x + r * Math.cos(0.99) - 1, y + r * Math.sin(0.99) + 1, 2, 2)
  }

  function pines(b, x) {
    for (const [u, tall] of [
      [-46, 66],
      [-18, 92],
      [14, 74],
      [52, 50],
      [70, 60],
    ]) {
      b.d(shade, x + u, -tall, 4, tall + deep)
      for (let n = 0; n < 4; n++)
        b.disk(
          n % 2 ? tone : shade,
          x + u + (n % 2 ? 6 : -5),
          -tall + 4 + n * tall * 0.13,
          11 - n * 1.5,
          4,
        )
    }
  }

  function stilts(b, x) {
    for (const [u, lean] of [
      [-22, -8],
      [-7, -2],
      [9, 3],
      [24, 9],
    ])
      b.line(shade, x + u, -46, x + u + lean * 1.6, deep, 2)
    b.d(tone, x - 30, -72, 60, 27)
    hull(b, shade, [
      [x - 36, -71],
      [x - 20, -90],
      [x + 24, -90],
      [x + 37, -71],
    ])
    b.d(tone, x + 12, -101, 5, 14)
    b.d(light, x - 16, -64, 6, 7)
    b.d(shade, x + 6, -64, 6, 7)
  }

  function mast(b, x) {
    b.line(shade, x - 2, deep, x + 5, -104, 3)
    for (let n = 0; n < 5; n++) b.d(tone, x - 9 + n * 2.6, -34 - n * 15, 20 - n * 3, 2)
    for (const u of [-72, 66]) b.line(tone, x + 4, -92, x + u, deep)
    b.d(light, x + 4, -107, 3, 3)
  }

  function coast(b, x) {
    for (let u = -130; u < 130; u += 2) {
      const y = -R(
        18 * Math.cos((u / 130) * 1.57) ** 0.6 + 5 * Math.sin(u * 0.05) + 3 * Math.sin(u * 0.17),
      )
      // Its two ends go under.
      const sunk = y + R(deep * Math.abs(u / 130) ** 7)
      b.d(tone, x + u, sunk, 2, deep - sunk)
    }
    limb(b, shade, [
      [x + 40, -12, 5],
      [x + 40, -58, 3.5],
    ])
    b.d(tone, x + 35, -64, 11, 3)
    b.d(light, x + 38, -70, 5, 6)
    b.d(shade, x + 36, -73, 9, 3)
  }

  function viaduct(b, x) {
    b.d(tone, x - 100, -46, 172, 7)
    for (let n = 0; n < 6; n++) {
      const u = x - 96 + n * 32
      b.d(shade, u, -40, 7, 40 + deep)
      for (let v = 0; v < 8; v++) b.d(tone, u + 7, -40 + v, R(v < 7 ? (8 - v) ** 2 / 6 : 0), 1)
      for (let v = 0; v < 8; v++) {
        const w = R((8 - v) ** 2 / 6)
        b.d(tone, u - w, -40 + v, w, 1)
      }
    }
    // The last arch has fallen.
    b.d(tone, x + 72, -46, 6, 4)
    b.d(shade, x + 88, 0, 14, deep)
  }
}
