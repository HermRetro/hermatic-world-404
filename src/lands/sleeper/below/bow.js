import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { nightSky } from '../country/night.js'
import { below, leftOf, lineOf } from '../line.js'
import { carriage, littleAgnes, littlePiece, rail, wholeTrain } from './afar.js'

// The long way round. Whoever sits on the thirteenth piece is not led below the train with the others: hers
// swings out on its ropes, as wide as they are long, and for as long as that takes she sees all of it.
const scale = carriage / 640
const long = 10 * carriage
/** How much higher the sky stands there than below the train. */
const lift = 300
const calm = (k) => k * k * (3 - 2 * k)

/** Where the left end of the train is, seen from her, after `u` of the way. */
const swing = (u) => Math.round(-long * calm(Math.max(0, Math.min(1, (u - 0.05) / 0.9))))
const rise = (u) => Math.round(108 + 32 * Math.sin(Math.PI * Math.max(0, Math.min(1, u))))

/** Her answer from the windows: whoever sees her lamp go down puts his up, one carriage after another. */
function lit(trip, w, n) {
  if (trip.asked === undefined) return 1
  const age = w.time - trip.asked - 0.5 - n * 0.16
  if (age < 0 || age > 0.9) return 1
  return age < 0.45 ? 0.1 : 0.5
}

function piece(b, land, hook, x, y, share) {
  const letter = lineOf(land).hooks[hook]
  if (!letter || letter === 'x') return
  const { ctx } = b
  if (!below(land, hook)) {
    const left = x + Math.round((leftOf(land, hook) - land.left) * scale)
    ctx.drawImage(littlePiece(letter), left, y - 19)
    return
  }
  // From behind, on its way to the front again: canvas on three laths.
  const left = x - 25 + Math.round((long + 50) * share(land, { hook, col: 0 }, 320)) - carriage / 2
  b.d(ink, left, y + 85, carriage, 15)
  b.d('#5c4a5c', left + 1, y + 86, carriage - 2, 13)
  b.d('#6d5668', left + 1, y + 86, carriage - 2, 3)
  for (const u of [1, 23, 46]) b.d('#a85c50', left + u, y + 86, 3, 13)
}

function works(b, land, x, y, share) {
  const { d, disk, ctx } = b
  const { phi, hooks } = lineOf(land)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 9, y - 40, long + 18, 160)
  ctx.clip()
  for (let hook = 0; hook < hooks.length; hook++) piece(b, land, hook, x, y, share)
  ctx.restore()
  // The belt all of it hangs on, from the one roller round the other.
  d(ink, x - 8, y + rail, long + 16, 3)
  d('#8993ae', x - 8, y + rail, long + 16, 1)
  d(ink, x - 8, y + 82, long + 16, 3)
  d('#8993ae', x - 8, y + 82, long + 16, 1)
  for (const u of [x - 10, x + long + 10]) {
    d(ink, u - 1, y + rail + 4, 3, 54)
    d('#4d5a86', u, y + rail + 4, 1, 54)
    for (const v of [y + rail + 5, y + 85]) {
      disk(ink, u, v, 6)
      disk('#a85c50', u, v, 4)
      for (const a of [0, 2.1, 4.2])
        d(ink, u + 3 * Math.cos(phi / 40 + a), v + 3 * Math.sin(phi / 40 + a), 1, 1)
    }
  }
}

// Two ropes, from the harness on her back to the ends of the deck.
function ropes(b, from, to) {
  for (const side of [-1, 1]) {
    const [x, y] = [from[0] + side * 9, from[1]]
    const [u, v] = [to[0] + (side < 0 ? -55 : 67), to[1]]
    const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let k = 0; k <= n; k += 1) {
      const part = k / n
      const sag = 26 * 4 * part * (1 - part)
      b.d(
        part > 0.6 ? '#d4a27c' : '#a5743c',
        x + (u - x) * part,
        y + (v - y) * part + sag,
        part > 0.75 ? 2 : 1,
        1,
      )
    }
  }
}

/** Somebody in the works leans out over the roof and is still at it. */
function painter({ d, line }, x, y, t, still) {
  const up = still ? 0 : Math.round(1.5 * Math.sin(t * 2.2))
  d(ink, x - 3, y - 1, 7, 8)
  d('#dca440', x - 2, y + 1, 5, 6)
  d('#c98a6c', x - 1, y - 2, 3, 3)
  d('#5c344a', x - 2, y - 3, 4, 2)
  line('#d4a27c', x + 2, y + 2, x + 9, y - 8 + up, 1)
  d(cream, x + 9, y - 10 + up, 2, 3)
}

/** All that she sees. `share` says how far a piece has come on its way back below the train. */
export function wideView(b, land, trip, w, t, share) {
  const { ctx } = b
  const h = w.hero
  const shown = ctx.globalAlpha
  const { width, height } = ctx.canvas
  const { e, f } = ctx.getTransform()
  const [from, top] = [Math.round(-e), Math.round(-f)]
  const [x, y] = [Math.round(h.x) + swing(trip.u), Math.round(h.y) - rise(trip.u)]
  ctx.save()
  b.d(ink, from, top, width, height)
  ctx.translate(0, lift)
  nightSky(ctx, from, width)
  ctx.translate(0, -lift)
  works(b, land, x, y, share)
  const { phi } = lineOf(land)
  const middle = x + long / 2
  littleAgnes(b, middle, y + 82, phi, w.reduced)
  ropes(b, [middle + 8, y + 58], [Math.round(h.x), Math.round(h.y) + 12])
  painter(b, x + 8 * carriage + 40, y + 1, t, w.reduced)
  // Whoever she is just going by has a hand up.
  const near = (n) => Math.abs(x + (n + 0.5) * carriage - h.x) < 45 || lit(trip, w, n) < 1
  wholeTrain(b, x, y, (n) => lit(trip, w, n), near)
  for (let n = 0; n < 10; n++)
    emit(ctx, x + (n + 0.5) * carriage, y + 12, 44, 0xffb060, 0.7 * shown * lit(trip, w, n))
  for (let n = 0; n < 5; n++) {
    // Steam from the kettle, out of the funnel.
    const k = w.reduced ? n / 5 : (t * 0.22 + n / 5) % 1
    b.disk(k < 0.5 ? '#a9a2c0' : '#77708c', x + long - 9 - 34 * k, y - 4 - 22 * k, 1 + 3 * k, 1 + 2 * k)
  }
  for (const u of [x - 4, x + long + 3]) b.d(peach, u, y + 16, 2, 2)
  ctx.restore()
}
