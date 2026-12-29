import { still } from '../kit/paint/decor.js'
import { brush } from '../../art/brush.js'

// The slope between the two galleries of trees. A hart and its calf lift
// their heads at the sound of the saw, then bound up the detour.
const R = Math.round
const S = Math.sin
const ridge = (x) => R(14 + 0.0014 * x ** 2 + 6 * S(0.037 * x) + 2 * S(0.083 * x))
const shadow = '#171a34'
const dusk = '#292640'

// The ridge is far enough away for the low mist to gather in its folds.
const hills = still(680, 282, (b) => {
  b.ctx.translate(340, 80)
  for (let x = -337; x < 337; x++) {
    const y = ridge(x)
    const grass = R(Math.max(0, 3 * S(x * 0.17) + 2 * S(x)) * b.rnd())
    b.d(dusk, x, y - grass, 1, 202 - y + grass)
    if (S(0.09 * x) > 0) b.d('#674656', x, y - grass)
    const fold = y + R(30 + 13 * S(x * 0.046) - 3 * b.rnd())
    const mist = y + R(48 + 8 * S(x * 0.028) - 5 * b.rnd())
    if (fold < 202) b.d('#25233f', x, fold, 1, 202 - fold)
    if (mist < 202) b.d('#201f39', x, mist, 1, 202 - mist)
  }
  for (const x of [-223, -196, -188, -101, -82, 94, 110, 166, 199, 207, 241])
    b.pine(x, ridge(x) + 5, R(19 + 36 * b.rnd()), '#211e39', '#322841')
})

function hart({ d, line, disk }, { at, way, time, age, small, pale }) {
  const scale = small ? 0.7 : 1
  const leap = age > 0.5 && age < 3.1
  const alert = age >= 0 && age <= 3.1
  const cycle = leap ? (age - 0.5) * 12 : time
  const bound = leap ? Math.max(0, S(cycle)) : 0
  const low = alert ? 0 : Math.max(0, 2 * S(time * 0.64) - 1)
  const x = R(at + (age > 0.5 && age < 7 ? way * Math.min(185, (age - 0.5) * 72) : 0))
  const y = ridge(x)
  const u = (i) => x + R(way * i * scale)
  const v = (i) => y - R((i + bound * 7) * scale)
  const coat = pale ? '#b6a3ab' : shadow
  const light = pale ? '#f4d7bc' : '#856069'
  for (const side of [-1, 1]) {
    for (const far of [0, 1]) {
      const hip = 6 * side + far * 2
      const spread = leap ? side * S(cycle + far * 0.76) * 4 : 0
      const knee = hip + spread - side * 2
      const hoof = u(hip + spread * 1.5 + far * 2)
      const foot = ridge(hoof) - R(bound * (far ? 5 : 8))
      line(coat, u(hip), v(13), u(knee), v(6), 2)
      line(coat, u(knee), v(6), hoof, foot)
    }
  }
  disk(coat, x, v(14), 10 * scale, 4.4 * scale)
  line(light, u(-8), v(17), u(4), v(18))
  line(coat, u(-8), v(15), u(-12), v(alert ? 19 : 17), 2)
  const head = 11 + low * 6
  const h = 24 - low * 21 - (leap ? 2 : 0)
  line(coat, u(6), v(14), u(head), v(h), small ? 3 : 4)
  disk(coat, u(head), v(h), 3 * scale, 2.5 * scale)
  line(coat, u(head), v(h), u(head + 5), v(h - 1), 2)
  line(coat, u(head), v(h + 1), u(head - 4), v(h + (alert ? 5 : 3)), 2)
  if (!small) {
    for (const side of [-1, 1]) {
      line(coat, u(head), v(h + 1), u(head + 5 * side), v(h + 7))
      line(coat, u(head + 5 * side), v(h + 7), u(head + 4 * side), v(h + 10))
      line(coat, u(head + 2 * side), v(h + 4), u(head + 1 * side), v(h + 8))
      d(light, u(head + 4 * side), v(h + 10))
    }
  }
  d('#ffd294', u(head + 1), v(h + 1))
}

export function clearing(ctx, { land, w, g, ox, oy, W, H, t }) {
  if (ox > -1410 || ox + W < -2330 || oy > 200 || oy + H < -30) return
  const b = brush(ctx)
  const center = -1870
  const camera = ox + W / 2
  const shift = R((camera - center) * 0.16)
  const { at = -99, dir = 1 } = land.state.startled ?? {}
  const age = w.reduced ? -1 : w.time - at
  const time = w.reduced ? 0 : t
  const pale = g.world.zones[0].event === 'white-stag'
  ctx.save()
  ctx.translate(center + shift, 0)
  hills(ctx, 0, 202)
  // The two lifts of the ground hide their departure. Wait between
  // passes so only a patient visitor sees them step out again.
  if (age < 3.3 || age >= 7) {
    const fade = age >= 7 ? age - 7 : (3.3 - age) * 1.5
    ctx.globalAlpha *= Math.max(0, Math.min(1, fade))
    const way = age < 7 ? dir : g.errands.has('pine-hart') ? -1 : 1
    hart(b, { at: 6, way, time, age, small: false, pale })
    hart(b, { at: 6 - way * 30, way, time: time + 4, age: age - 0.24, small: true, pale })
  }
  ctx.restore()
}
