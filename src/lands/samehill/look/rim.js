import { bare } from './glow.js'

// What stands behind the fog while the valley is full of tea: a white wall that curves up at both ends of the
// picture, with a blue stripe round it. Whoever has looked into the cup has seen it before.
const R = Math.round
const tones = {
  lip: '#fff3e4',
  wall: '#aebccd',
  light: '#c6d0da',
  shade: '#92a5bd',
  stripe: '#4f79b8',
  dark: '#40639d',
}
const [high, bend, hem] = [214, 46, 44]

function live(b, s) {
  const { w } = s
  const { tide = 0 } = w.lands.get('samehill').state
  if (tide <= 0.01) return
  const mid = (s.left + s.right) / 2
  const half = (s.right - s.left) / 2
  // Its foot is where the crest is, wherever she stands.
  const foot = s.foot
  const part = w.reduced ? Math.ceil(tide * 3) / 3 : tide
  for (let x = R(s.left); x < s.right; x += 4) {
    const u = (x + 2 - mid) / half
    const up = R((bend * u * u) / 2) * 2
    const top = foot - R(high * part) - up
    const side = u < -0.35 ? tones.light : u > 0.55 ? tones.shade : tones.wall
    b.d(side, x, top, 4, Math.max(0, s.bottom - top))
    b.d(tones.lip, x, top, 4, 5)
    b.d(tones.shade, x, top + 5, 4, 2)
    b.d(tones.stripe, x, top + hem, 4, 24)
    b.d(tones.dark, x, top + hem + 21, 4, 3)
    b.d(tones.stripe, x, top + hem + 30, 4, 4)
  }
  // The light of a very large window, bent by the glaze.
  for (let n = 0; n < 9; n++) {
    const x = R(mid - half * 0.62 + n * 3)
    const up = R((bend * 0.38) / 2) * 2
    b.d(tones.lip, x, foot - R(high * part) - up + 14 + n, 3, 22 - n)
  }
}

export const rim = () => bare(live)
