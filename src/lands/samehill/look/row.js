// The other hills. Whoever climbs above the fog finds out that she is not the only one who has done so.
const R = Math.round
const S = Math.sin
// Where the crown of the real tree is, and from which height on she is in it.
const [crown, above] = [-12240 + 134 * 16, -316 + 12 * 16]

/** She from behind: round hair with the band and the shells of her headphones, a dress, two legs. */
const standing = [
  '...www...',
  '.wwKKKww.',
  '.wKKKKKw.',
  'wwKKKKKww',
  'wWKKKKKWw',
  'wWKKKKKWw',
  '.wKKKKKw.',
  '.wwKKKww.',
  '..wKKKw..',
  '.wKKKKKw.',
  '.wwKwKww.',
  '..wKwKw..',
  '..wwwww..',
]
const steps = ['..wKwwKw.', '.wKwwKw..'].map((legs) => [...standing.slice(0, 11), legs, standing[12]])
/** Sitting she has let her legs hang over the edge. */
const seated = [...standing.slice(0, 10), '.wwwwwww.']
const tones = { w: '#f3efe6', W: '#ffffff', K: '#0c0c12' }

/** The bough she stands on, over the middle of the crown, as over there where one looks from. */
const platform = -108

function small({ d }, rows, x, y, scale) {
  const [wide, high] = [9, rows.length].map((n) => Math.max(1, R(n * scale)))
  for (let v = 0; v < high; v++)
    for (let u = 0; u < wide; u++) {
      const tone =
        tones[rows[Math.floor(((v + 0.5) * rows.length) / high)][Math.floor(((u + 0.5) * 9) / wide)]]
      if (tone) d(tone, x - (wide >> 1) + u, y - high + v)
    }
}

/**
 * Somebody small, black and white, in the crown of a tree over there. She stands, sits and jumps as the one does
 * who looks at her, and she looks at the next one: all one ever sees is her back.
 */
function sheIsThere(b, x, tall, w) {
  const h = w.hero
  if (h.y > above) return
  const unit = tall / 62
  const sits = h.sit > 0 || h.ride
  const up = h.ground || h.ride ? 0 : R(Math.max(0, Math.min(5, -h.vy / 60)) * unit) + 1
  const along = R(Math.max(-60, Math.min(60, h.x - crown)) * 0.15 * unit)
  const walks = !sits && Math.abs(h.vx) > 12 && !w.reduced
  const rows = sits ? seated : walks ? steps[Math.floor(w.time * 7) % 2] : standing
  small(b, rows, R(x - tall * 0.2) + along, R(platform * unit) - up, Math.max(0.24, unit))
}

/**
 * Hills that stand out of the fog in a row, each with its lamp and its tree, from as large as a house to as
 * small as a crumb. `from` is where the first and nearest stands, in pixels of the layer. The ninth is dark
 * until somebody has been met there.
 */
export function hillsInARow({ body, shade, rim, lamp, from, period = 2560, many = 9 }) {
  const hills = []
  let x = 0
  for (let n = 0; n < many; n++) {
    const tall = R(62 * 0.72 ** n + 3)
    hills.push({ x: from - x - tall * 1.5, tall })
    x += tall * 2.5 + 11
  }
  const lampOf = (x, tall) => [x + tall * 0.2, -tall - Math.max(1, R((17 * tall) / 62))]
  function shining(b, x, tall) {
    const [u, v] = lampOf(x, tall)
    const r = Math.max(1, R((3 * tall) / 62))
    for (const [grow, tone] of [
      [3, lamp[0]],
      [1.8, lamp[1]],
    ])
      if (tall > 7) b.disk(tone, u + 1, v, r * grow)
    b.d(lamp[2], u, v - r / 2, Math.max(1, r), Math.max(1, r))
  }
  return {
    period,
    up: 146,
    down: 40,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      // The row is longer than what is left of the sheet, so it goes on at both ends of it.
      const all = hills.flatMap((hill, n) =>
        [-period, 0, period].map((on) => ({ ...hill, x: hill.x + on, n })),
      )
      for (const { x, tall, n } of all) {
        // The feet go down behind the sea of fog, wherever its surface is seen from above.
        const [half, high] = [tall * 1.35 + 24, tall + 40]
        for (let u = -R(half); u <= half; u++) {
          const y = R(40 - high * 0.5 * (1 + Math.cos((Math.PI * u) / half)))
          // The dark side begins where the hill turns away, and not along a line.
          const turn = half * 0.2 + 5 * S(u * 0.9) + (40 - y) * 0.12
          b.d(u > turn ? shade : body, x + u, y, 1, 40 - y)
          if (tall > 5) b.d(rim, x + u, y, 1, 1)
        }
        const size = tall / 62
        if (tall > 7) {
          const u = x - tall * 0.2
          b.d(body, u, -tall * 1.5, Math.max(1, R(4 * size)), tall * 0.6)
          for (const [dx, dy, r] of [
            [-13, -101, 13],
            [14, -102, 14],
            [0, -96, 12],
            [21, -90, 9],
          ])
            b.disk(shade, u + dx * size, dy * size, Math.max(1, r * size))
          b.d(rim, u - 12 * size, platform * size, 25 * size, 1)
        }
        const [u, v] = lampOf(x, tall)
        if (tall > 9) b.d(body, u, v, Math.max(1, R(2 * size)), -tall - v + 1)
        if (n < many - 1) shining(b, x, tall)
      }
    },
    live(b, s) {
      const { w } = s
      const known = w.on(w.lands.get('samehill'), 'clear')
      const first = Math.floor((s.left - from) / period) * period
      for (let on = first; on < s.right + period; on += period)
        for (const [n, { x, tall }] of hills.entries()) {
          if (x + on < s.left - 40 || x + on > s.right + 40) continue
          b.ctx.save()
          b.ctx.translate(on, s.foot)
          if (known && n === many - 1) shining(b, x, tall)
          sheIsThere(b, x, tall, w)
          b.ctx.restore()
        }
    },
  }
}
