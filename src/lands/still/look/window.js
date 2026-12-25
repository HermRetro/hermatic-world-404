import { decor } from '../../kit/paint/decor.js'
import { dark, face, ink, light, part, R, wood } from './tones.js'

// Windows of the tower are holes in its wall and show what is out there. Their upper corners are walled round and
// their bars have mostly stayed in place.

/** `x`, `y` is the upper left corner of the hole. `wall` closes its corners; `bars` across, `high` ones from the top. */
export function pane({ d }, x, y, w, h, { wall, bars = 1, cross = 0.45, tone = wood, frame = light }) {
  const r = w / 2
  for (let v = 0; v < r; v++) {
    const gap = R(r - Math.sqrt(r * r - (r - v) ** 2))
    if (!gap) continue
    d(wall, x, y + v, gap, 1)
    d(wall, x + w - gap, y + v, gap, 1)
    d(ink, x + gap, y + v, 3, 1)
    d(ink, x + w - gap - 3, y + v, 3, 1)
  }
  for (const u of [0, w - 3]) {
    d(ink, x + u, y + R(r), 3, h - R(r))
    d(tone, x + u + 1, y + R(r), 1, h - R(r))
  }
  d(ink, x + R(r) - 6, y, 12, 2)
  for (let n = 1; n <= bars; n++) {
    const u = x + R((n * w) / (bars + 1)) - 1
    d(ink, u, y + 1, 2, h - 1)
    d(tone, u, y + 1, 1, h - 1)
  }
  d(ink, x, y + R(h * cross), w, 2)
  d(tone, x, y + R(h * cross), w, 1)
  d(ink, x - 5, y + h - 1, w + 10, 6)
  d(dark, x - 4, y + h, w + 8, 4)
  d(frame, x - 4, y + h, w + 8, 1)
}

/** The windows of the supper and of the belfry on the old page. It stands with its foot in the middle of the hole. */
export const oldPane = ({ w, h, bars }) => ({
  era: 'then',
  free: true,
  w,
  h,
  kind: decor({
    w: w + 10,
    h: h + 6,
    layer: -5,
    paint: (b) => pane(b, 5, 0, w, h, { wall: '#5a3142', bars }),
  }),
})

/**
 * A curtain at the side of a window, drawn towards `way`. `blown` is how far the wind has it, 0 to 1: it hangs in folds,
 * or stands out into the room.
 */
export function curtain({ d }, x, y, long, way, blown, t) {
  for (let v = 0; v < long; v++) {
    const u = v / long
    const swing = R((26 * u ** 1.6 + 5 * Math.sin(t * 2.4 - u * 5)) * blown)
    const wide = R(13 - 5 * Math.sin(Math.min(1, u * 1.4) * Math.PI) * (1 - blown) + 4 * u * blown)
    const from = way > 0 ? x + swing : x - swing - wide
    d(ink, from - 1, y + v, wide + 2, 1)
    for (let i = 0; i < wide; i += 3) d((i / 3) % 2 ? '#8a5257' : '#b06a5c', from + i, y + v, 3, 1)
    d(face, way > 0 ? from + wide - 1 : from, y + v, 1, 1)
  }
}

/** The rail over it. */
export function rail({ d }, x, y, w) {
  d(ink, x, y - 1, w, 4)
  d('#d99a5f', x + 1, y, w - 2, 1)
  for (const u of [0, w - 4]) {
    d(ink, x + u - 1, y - 2, 6, 6)
    d(light, x + u, y - 1, 3, 2)
  }
}

export const wind = (t, from, to) => part(t, from, from + 0.6) * (1 - part(t, to - 1.5, to))
