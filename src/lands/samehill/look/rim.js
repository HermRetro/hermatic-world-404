import { bare } from './glow.js'

// What stands behind the fog while the valley is full of tea: a white wall that curves up at both ends of the
// picture, with a blue stripe round it. Whoever has looked into the cup has seen it before.
const R = Math.round
const tones = {
  lip: '#fff3e4',
  wall: '#aebccd',
  shade: '#92a5bd',
  gleam: '#d5dde0',
  stripe: '#4f79b8',
  dark: '#40639d',
}
const [high, bend, hem] = [140, 46, 40]

function live(b, s) {
  const { w } = s
  const land = w.lands.get('samehill')
  const { tide = 0 } = land.state
  if (tide <= 0.01) return
  // It goes no farther than the fog it is seen through.
  const thin = (x) => {
    const col = (x + s.dx - land.left) / 16
    return Math.max(0, Math.min(1, (col - 77) / 6, (203 - col) / 6))
  }
  const { ctx } = b
  const before = ctx.globalAlpha
  const mid = (s.left + s.right) / 2
  const half = (s.right - s.left) / 2
  // Its foot is where the crest is, wherever she stands.
  const foot = s.foot
  const part = w.reduced ? Math.ceil(tide * 3) / 3 : tide
  for (let x = R(s.left); x < s.right; x += 4) {
    ctx.globalAlpha = before * thin(x)
    const u = (x + 2 - mid) / half
    const up = R((bend * u * u) / 2) * 2
    const top = foot - R(high * part) - up
    b.d(tones.wall, x, top, 4, Math.max(0, s.bottom - top))
    b.d(tones.lip, x, top, 4, 5)
    // The small cup and the great cup are one. A pair of reflections
    // runs round the far side of the rim each time the water drops.
    const age = w.time - (land.state.lastSip ?? -2)
    if (age < 1.1 && Math.abs(Math.abs(u) - (w.reduced ? 0.42 : age)) < 0.065)
      b.d('#ffc174', x, top - 2, 4, 5)
    b.d(tones.shade, x, top + 5, 4, 2)
    b.d(tones.stripe, x, top + hem, 4, 24)
    b.d(tones.dark, x, top + hem + 21, 4, 3)
    b.d(tones.stripe, x, top + hem + 30, 4, 4)
  }
  ctx.globalAlpha = before
  // The light of a very large window with a cross in it, bent by the glaze.
  for (let n = 0; n < 15; n++) {
    if (n === 7) continue
    const x = R(mid - half * 0.62) + n * 2
    const u = (x - mid) / half
    const top = foot - R(high * part) - R(bend * u * u) + 12
    const round = n < 2 || n > 12 ? 2 : 0
    for (const v of [0, 11]) b.d(tones.gleam, x, top + v + (v ? 0 : round), 2, 9 - round)
  }
}

export const rim = () => bare(live)
