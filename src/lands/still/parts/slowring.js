import { never, placeOf } from './bell.js'

// Sound is slow here. A stroke of the bell is a pale circle that grows by eight squares in every second of T. It
// hangs in the air while she stands, goes through rock as if there were none, and shrinks into its bell again
// when T runs back.
const R = Math.round
export const pace = 8 * 16
const widest = 2400
const [bright, faint, ink] = ['#fff3bb', '#e9c98f', '#2a2440']

/** How far the last stroke has come, in pixels, or null when there is none at this time. */
export function reached({ kept }) {
  const far = (kept.t - kept.rung) * pace
  return kept.rung === never || far < 0 || far > widest ? null : far + 8
}
export const source = (land) => placeOf(land, land.kept.rung)

const kind = {
  always: true,
  layer: 6,
  start(it) {
    const { left, right, top, bottom } = it.land
    Object.assign(it, { x: (left + right) / 2, y: bottom, w: right - left, h: bottom - top, far: null })
  },
  // It is heard when it comes past her, and that may be long after it was rung.
  step(it, w) {
    const { land } = it
    const far = reached(land)
    const before = it.far
    it.far = far
    if (far === null || before === null) return
    const [x, y] = source(land)
    const h = w.hero
    const away = Math.hypot(h.x - x, h.y - 20 - y)
    if (away > 200 && before < away !== far < away)
      w.noise('bell', h.x, h.y - 20, { note: 0, volume: 0.5 })
  },
  paint(it, b) {
    const far = reached(it.land)
    if (far === null) return
    const [x, y] = source(it.land)
    const { e, f } = b.ctx.getTransform()
    const { width, height } = b.ctx.canvas
    const view = { left: -e - 4, top: -f - 4, right: width - e + 4, bottom: height - f + 4 }
    circle(b, x, y, far, view, 5, bright)
    if (far > 40) circle(b, x, y, far - 12, view, 13, faint)
  },
}

/** A circle of single squares, `apart` pixels from one to the next; only what lies in the picture is counted. */
function circle({ d }, cx, cy, r, view, apart, color) {
  const steep = r * Math.SQRT1_2
  const put = (x, y) => {
    d(ink, R(x) - 1, R(y) - 1, 4, 4)
    d(color, R(x), R(y), 2, 2)
  }
  const from = (at, low) => at + Math.ceil((low - at) / apart) * apart
  for (
    let x = from(cx, Math.max(view.left, cx - steep));
    x <= Math.min(view.right, cx + steep);
    x += apart
  ) {
    const dy = Math.sqrt(r * r - (x - cx) ** 2)
    for (const y of [cy - dy, cy + dy]) if (y > view.top && y < view.bottom) put(x, y)
  }
  for (
    let y = from(cy, Math.max(view.top, cy - steep));
    y <= Math.min(view.bottom, cy + steep);
    y += apart
  ) {
    const dx = Math.sqrt(r * r - (y - cy) ** 2)
    for (const x of [cx - dx, cx + dx]) if (x > view.left && x < view.right) put(x, y)
  }
}

export const slowRing = () => ({ kind, id: 'slow-ring', x: 0, y: 0, free: true })
