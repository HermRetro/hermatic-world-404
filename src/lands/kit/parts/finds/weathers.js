import { ink, peach } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'

// Six weathers so small that each fits into a square. Doors blow them through a crack, she keeps a square
// of each, and the house they belong to can show them on its wall.

const R = Math.round
const wrap = (a, n) => ((a % n) + n) % n

// Something falling through a box, `n` of them: `put(u, v, i)` for each, inside the box.
function falling(n, w, h, t, speed, slant, put) {
  for (let i = 0; i < n; i++) {
    const v = wrap(speck(i, 1, 9) * h + t * speed * (0.8 + 0.4 * speck(i, 2, 9)), h)
    const u = wrap(speck(i, 3, 9) * w - v * slant, w)
    put(Math.floor(u), Math.floor(v), i)
  }
}

const kinds = {
  rain: {
    back: ['#30546a', '#27506e'],
    paint(put, w, h, t) {
      falling(R((w * h) / 18), w, h, t, 46, 0.2, (u, v, i) =>
        put(i % 3 ? '#a5f3ee' : '#d8f4ff', u, v, 1, 3),
      )
    },
  },
  snow: {
    back: ['#6a78a3', '#53628f'],
    paint(put, w, h, t) {
      falling(R((w * h) / 20), w, h, t, 7, 0, (u, v, i) =>
        put('#fff8e8', u, v, i % 4 ? 1 : 2, i % 4 ? 1 : 2),
      )
    },
  },
  wind: {
    back: ['#8fc3b4', '#6aa7a0'],
    paint(put, w, h, t) {
      for (let i = 0; i < h / 3; i++) {
        const long = 4 + (i % 3) * 3
        put(
          '#e6f4f0',
          R(wrap(speck(i, 4) * 60 + t * (18 + 9 * (i % 3)), w + long)) - long,
          1 + i * 3,
          long,
          1,
        )
      }
      const u = R(wrap(t * 14, w + 6)) - 3
      put('#c4545c', u, R(h * 0.55 + 2 * Math.sin(u * 0.7)), 2, 2)
    },
  },
  fog: {
    back: ['#a9b4bd', '#8b98a8'],
    paint(put, w, h, t) {
      for (let v = 1; v < h; v += 3) {
        const long = R(w * (0.45 + 0.4 * speck(v, 6)))
        const from = R(wrap(speck(v, 5) * w + t * (v % 2 ? 2.5 : -2), w + long)) - long
        put(v % 2 ? '#e6e8e6' : '#c8cfd2', from, v, long, 2)
      }
    },
  },
  storm: {
    back: ['#343a63', '#20274b'],
    paint(put, w, h, t) {
      falling(R((w * h) / 22), w, h, t, 60, 0.7, (u, v) => put('#7e8bb3', u, v, 1, 2))
      // One stroke in eight seconds. It always hangs there a little, so it is no flash.
      const lit = wrap(t, 8) < 0.5 ? '#fff3bb' : '#6a72a8'
      const x = R(w * 0.45)
      const leg = Math.ceil(h / 3)
      put(lit, x + 1, 1, 2, leg)
      put(lit, x - 1, leg, 3, 1)
      put(lit, x - 1, leg, 2, leg)
      put(lit, x - 2, 2 * leg - 1, 1, h - 2 * leg)
    },
  },
  stars: {
    back: ['#28316a', '#171c48'],
    paint(put, w, h, t) {
      for (let i = 0; i < (w * h) / 22; i++)
        put(i % 3 ? '#a4aee0' : '#fff3bb', R(speck(i, 7) * (w - 1)), R(speck(i, 8) * (h - 1)), 1, 1)
      const u = wrap(t, 3.4) * 1.7
      if (u > 1.2) return
      for (let i = 0; i < 5; i++)
        put(i ? '#ffcc87' : '#fff3bb', R(w - u * w + i), R(u * h * 0.8 - i * 0.7), 1, 1)
    },
  },
}

/** Every weather there is a door and a square for. */
export const skies = Object.keys(kinds)

/** Whether there is such a weather. Throws with the list if not. */
export function known(sky, who) {
  if (!kinds[sky]) throw Error(who + ' knows no weather ' + sky + ', only ' + skies.join(', '))
}

/** A box full of weather, `x` and `y` its upper left corner. Nothing is painted outside it. */
export function weatherIn({ d }, sky, x, y, w, h, t) {
  const { back, paint } = kinds[sky]
  d(back[0], x, y, w, h)
  d(back[1], x, y + R(h * 0.6), w, h - R(h * 0.6))
  paint(
    (color, u, v, wide, tall) => {
      const [a, b] = [Math.max(0, u), Math.max(0, v)]
      const [c, e] = [Math.min(w, u + wide), Math.min(h, v + tall)]
      if (c > a && e > b) d(color, x + a, y + b, c - a, e - b)
    },
    w,
    h,
    t,
  )
}

/** A square of weather standing on `y`, sixteen pixels each way: what she takes, and what a house shows. */
export function skyTile(b, sky, x, y, t) {
  const left = R(x) - 8
  const top = R(y) - 16
  b.d(ink, left, top, 16, 16)
  weatherIn(b, sky, left + 1, top + 1, 14, 14, t)
  b.d(peach, left + 1, top + 1, 14)
  b.d('#ffffff55', left + 1, top + 2, 1, 12)
}
