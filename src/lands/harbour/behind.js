import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { backdrop } from '../kit/behind/index.js'
import { actors, front, stages } from './behind/index.js'
import { far, mid, near, under } from './behind/tones.js'
import { hours } from './hours.js'
import { farSwimmer } from './parts/swimmer/swimmer.js'
import { banks, heap, milk, streaks } from './look/clouds.js'
import { farBridge, farLantern } from './secrets/lantern.js'

// A sea of clouds to the end of the world, and rocks in it that are tied to each other as these are. Every layer
// is there three times, for the night, for both ends of the day and for the day.
const R = Math.round
const row = (n) => -1916 + 16 * n

// How far she is under the clouds: nothing at the floor of the Lee, all of it in the nets.
const below = ({ hero }) => Math.max(0, Math.min(1, (hero.y - row(59)) / 100))

/** One layer for each part of the day, the later ones over the earlier. */
const daily = (name, tones, art, place) =>
  Object.entries(hours).map(([part, shows]) => ({
    name: part === 'day' ? name : name + ' at ' + part,
    shows,
    art: art(tones[part]),
    ...place,
  }))

export const layers = [
  ...daily('streaks', far, (c) => streaks({ c, seed: 3 }), { depth: 0.96, y: row(40), drift: 1 }),
  ...daily('far', far, (c) => banks({ c, rows: 2, high: 40, wide: 70, many: 12, folds: 9, seed: 5 }), {
    depth: 0.92,
    y: row(36),
    drift: 1.5,
  }),
  stages.bank,
  ...daily(
    'rocks',
    mid,
    (c) =>
      banks({
        c,
        rows: 2,
        high: 52,
        wide: 96,
        many: 9,
        rocks: true,
        holes: [40, 700],
        folds: 9,
        seed: 11,
      }),
    { depth: 0.8, y: row(45) },
  ),
  stages.rope,
  ...daily('bridge', mid, farBridge.art, farBridge.place),
  farLantern.layer,
  ...daily(
    'near',
    near,
    (c) => banks({ c, rows: 1, high: 60, wide: 130, many: 8, folds: 11, seed: 17 }),
    {
      depth: 0.5,
      y: row(66),
      drift: 5,
    },
  ),
  stages.brink,
  ...daily('milk', under, (c) => milk({ c, seed: 2 }), { depth: 0.6, y: row(72) }).map((one) => ({
    ...one,
    shows: (w) => one.shows(w) * below(w),
  })),
  stages.near,
]

export const behind = backdrop({ layers, actors: [...actors, farLantern.actor], front })

// The old road paints its woods behind everything. Up here there is nothing beside the harbour but sky, so they
// are taken out, and the clouds go on past its ends as far as anybody sees from there.
export const beyond = { left: 660, right: 660, top: 340, bottom: 24 }

export function ownSky(ctx, scene) {
  ctx.clearRect(scene.ox, scene.oy, scene.W, scene.H)
  behind.paint(ctx, scene)
  farSwimmer(ctx, scene, brush(ctx))
}

// ---- in front: the clouds that the feet of the rocks stand in
const long = 640
const [up, down] = [90, 70]
const images = new Map()

function bankOf(part) {
  let image = images.get(part)
  if (image) return image
  image = canvas(long, up + down)
  const own = image.getContext('2d')
  // Whatever crosses the end of the strip is drawn at its beginning too.
  for (const shift of [-long, 0, long]) {
    own.save()
    own.translate(shift, up)
    const b = brush(own, 909)
    for (let n = 0; n < 6; n++) {
      const x = ((n + 0.25 + 0.5 * b.rnd()) * long) / 6
      heap(b, x, R(6 + 10 * b.rnd()), 78 + 40 * b.rnd(), 30 + 26 * b.rnd(), near[part], 26)
    }
    own.restore()
  }
  images.set(part, image)
  return image
}

export function feet(ctx, { ox, oy, W, H, w, t, land }) {
  const y = land.bottom - 6
  if (oy + H < y - up || oy > y + down) return
  const slide = w.reduced ? 0 : R(t * 3) % long
  for (const [part, shows] of Object.entries(hours)) {
    const alpha = shows(w)
    if (alpha <= 0) continue
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.beginPath()
    const { left, right } = beyond
    ctx.rect(land.left - left, y - up, land.right - land.left + left + right, up + down)
    ctx.clip()
    for (let x = Math.floor((ox - slide) / long) * long + slide; x < ox + W; x += long)
      ctx.drawImage(bankOf(part), x, y - up)
    ctx.restore()
  }
}
