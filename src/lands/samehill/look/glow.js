// The only light there is in the fog while the lamp is out: the campfire on the approach, a red smudge behind
// her. It is seen from the eastern half of the hill, and again from the western dip, because behind that lies
// the same road once more.
const R = Math.round
const S = Math.sin
const size = 16
const fire = 217
const rate = 0.22
const tones = ['#4a3350', '#6b3d50', '#9f514b', '#ed965b']

/** Layers drawn only while something is so. */
export const bare = (live) => ({
  period: 256,
  up: 1,
  down: 1,
  over: null,
  under: null,
  ground: () => 0,
  *paint() {
    yield
  },
  live,
})

/** Where the middle of the picture is, in columns of the land. */
export const middleOf = (s, land) => (s.left + s.dx + (s.right - s.left) / 2 - land.left) / size

function live(b, s) {
  const { w } = s
  const land = w.lands.get('samehill')
  const { fire: there = 0 } = land.state.again ?? {}
  if (!there) return
  const col = middleOf(s, land)
  if (col < 80 || col > 206) return
  const from = col < 140 ? col + 80 : col
  const away = fire - from
  const seen = there * Math.min(1, Math.max(0, (away - 13) / 8))
  if (!seen) return
  const x = R((s.left + s.right) / 2 + away * rate * size)
  const y = R(land.top + 25 * size - s.dy)
  // It is alive: it reaches up, sinks and leans, about once a second.
  const beat = 0.5 + 0.3 * S(s.t * 5.1) * S(s.t * 2.3) + 0.2 * S(s.t * 1.7)
  const { ctx } = b
  const before = ctx.globalAlpha
  for (const [n, tone] of tones.entries()) {
    ctx.globalAlpha = before * seen * [0.5, 0.6, 0.75, 0.95][n]
    const r = [40, 26, 14, 5][n] + R(beat * [6, 5, 4, 3][n])
    for (let v = -r; v <= r * 0.7; v += 2) {
      const half = Math.sqrt(Math.max(0, r * r - v * v)) * (v < 0 ? 0.8 + 0.2 * (1 + v / r) : 1.15)
      const ragged = 3 * S(v * 0.7 + n * 2) + 2 * S(v * 1.9)
      b.d(tone, x - half + ragged + (v < 0 ? (beat - 0.5) * -v * 0.2 : 0), y + v - r * 0.3, 2 * half, 2)
    }
  }
  ctx.globalAlpha = before
  s.shine(x, y - 6, 84, 0xff7a45, 0.8 * seen * (0.8 + 0.3 * beat))
}

export const glow = () => bare(live)
