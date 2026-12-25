// Somewhere to lie down or to sit, for as long as she likes. The furniture is drawn by whoever put it there.
const kind = {
  layer: -2,
  reach: 18,
  first: () => -8,
  start(it) {
    it.taken = false
  },
  prompt: (it, w) => (w.hero.ride || w.carried ? null : it.word),
  use(it, w, h) {
    if (w.carried) return null
    const rewound = h.rewound
    const back = { x: h.x, y: h.y }
    const [x, y] = [it.x + it.seat[0], it.y - it.seat[1]]
    let still = 0
    h.ground = h.hold = null
    h.vx = h.vy = 0
    if (it.faces) h.dir = it.faces
    w.noise(it.creaks, x, y)
    h.ride = {
      land: it.land.id,
      stance: it.stance,
      safe: true,
      step(own, input, dt) {
        still += dt
        own.vx = own.vy = 0
        // Whoever lies here is as quiet as whoever sits.
        own.sit = 1
        const up = still > 0.4 && (input.left || input.right || input.jump || input.use || input.up)
        if (own.rewound !== rewound || up) {
          own.ride = null
          own.sit = 0
          if (own.rewound === rewound) Object.assign(own, back)
          return
        }
        own.x = x
        own.y = y
        own.lastFloor = y
        it.rests?.(it, w, still, dt)
      },
    }
    return 'operate'
  },
}

/**
 * - `seat` where her feet are in it, `[pixels to the side, pixels up]`, `stance` 'lie' or 'sit', `word`
 * - `faces` 1 or -1, the side she looks to when she sits down
 * - `creaks` the sound of sitting down, `rests(it, w, seconds, dt)` every step she stays
 */
export const lounge = ({ creaks = 'cushion', stance = 'sit', ...more }) => ({
  kind,
  stance,
  creaks,
  h: 30,
  ...more,
})
