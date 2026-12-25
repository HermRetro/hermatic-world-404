import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { peachAt } from '../waters.js'

// The Long Dive: from the Eye at the bottom of the waterworks straight down through the rock. Where the two
// waters meet she turns over, and what was sinking becomes rising. The well sets her down on its shore, on her
// feet, which is to say on the ceiling. Whoever holds Down in the well goes back the same way; whoever has only
// fallen into it floats.
const R = Math.round
const seconds = 3.6
const ashore = 0.6
// Where in the well the way up begins, below its upper skin.
const mouth = 44

const ease = (u) => u * u * (3 - 2 * u)

function carry(it, w, h, { to, over = Infinity, end }) {
  const { rewound } = h
  const start = { x: h.x, y: h.y }
  let time = 0
  h.ground = h.hold = null
  h.low = false
  h.sit = 0
  w.noise('bubble', h.x, h.y)
  h.ride = {
    land: it.land.id,
    stance: 'stand',
    safe: true,
    step(own, input, dt) {
      if (own.rewound !== rewound) return void (own.ride = null)
      time += dt
      const u = Math.min(1, time / seconds)
      own.vx = own.vy = 0
      own.trail.length = 0
      own.x = start.x + (to.x - start.x) * ease(Math.min(1, u * 3))
      own.y = start.y + (to.y - start.y) * ease(u)
      if (own.y > over && !own.turned) turnOver(w, own)
      own.lastFloor = own.y
      if (w.ticks % 9 === 0)
        w.puff({
          x: own.x,
          y: own.y - 12,
          vy: -30,
          spread: 20,
          wide: 8,
          count: 2,
          life: 0.8,
          colors: bubbles,
        })
      if (u < 1) return
      own.ride = null
      end(own)
    },
  }
}
// Between two lands there is only rock, which is no hindrance on this way.
function turnOver(w, h) {
  h.turned = true
  if (w.carried) w.turn(w.carried, true)
  w.noise('bubble', h.x, h.y)
}
const bubbles = ['#fff3bb', '#ffcc87', '#9fd8d8']

function down(it, w, h) {
  const [{ x }, { y: well }] = it.ends
  // Head first through the well and out at its lower skin.
  const foot = well + 9 * 16
  carry(it, w, h, {
    to: { x, y: foot + 20 },
    over: it.turning,
    end: (own) => land(it, w, own, foot),
  })
}

// The last bit: out of the water and onto the shore beside it.
function land(it, w, h, foot) {
  const [x0, y0] = [h.x, h.y]
  let time = 0
  const { rewound } = h
  w.noise('splash', h.x, foot)
  h.ride = {
    land: it.land.id,
    stance: 'stand',
    safe: true,
    step(own, input, dt) {
      if (own.rewound !== rewound) return void (own.ride = null)
      time += dt
      const u = Math.min(1, time / ashore)
      own.dir = 1
      own.x = x0 + (it.shore - x0) * u
      own.y = y0 + (foot + 1 - y0) * u + 22 * Math.sin(Math.PI * u)
      own.lastFloor = own.y
      if (u < 1) return
      own.ride = null
      own.vy = -60
    },
  }
}

function up(it, w, h) {
  const [{ x, y }] = it.ends
  h.through = false
  carry(it, w, h, {
    to: { x, y: y - 24 },
    end: (own) => {
      it.rests = true
      own.vy = -60
      own.swimming = true
    },
  })
}

const works = 'waterworks'

const way = ride({
  w: 96,
  h: 16,
  rooted: true,
  oneway: true,
  bare: true,
  word: () => null,
  bore: null,
  start: (it) => (it.rests = false),
  step(it, w) {
    const h = w.hero
    const [{ x, y }, well] = it.ends
    // Back in the works she is not taken down again before she has swum away from their floor.
    if (it.rests && !h.ride && Math.hypot(h.x - x, h.y - y) > 70) it.rests = false
    if (h.ride || h.hold || Math.abs(h.x - x) > 48) return
    if (!it.rests && !h.turned && h.y > y - 8 && h.y < y + 30) return down(it, w, h)
    if (h.turned || !h.swimming || h.y > well.y + mouth || h.y < well.y) return
    // The works lie far above. Until they are there she floats under the rock.
    w.wanted.add(works)
    if (h.downFor > 0 && w.lands.get(works)?.sheet) up(it, w, h)
  },
  paint() {},
  live(it, b, w, t) {
    const [{ x, y: from }, { y: to }] = it.ends
    const { ctx } = b
    const { f } = ctx.getTransform()
    const [y0, y1] = [Math.max(from, -f - 8), Math.min(to + 4, ctx.canvas.height - f + 8)]
    if (y1 <= y0) return
    const time = w.reduced ? 0 : t
    for (let v = R(y0); v < y1; v++) {
      const edge = R(2.5 * Math.sin(v * 0.09) + 1.6 * Math.sin(v * 0.23 + 1))
      const far = Math.abs(v - it.turning) / 160
      const tone =
        v < it.turning ? (far > 0.5 ? '#1d4a63' : '#3a4a68') : peachAt(Math.min(to - v, v - it.turning))
      b.d(ink, x - 52 + edge, v, 104 - 2 * edge, 1)
      b.d('#1b6670', x - 50 + edge, v, 2, 1)
      b.d('#1b6670', x + 48 - edge, v, 2, 1)
      b.d(tone, x - 48 + edge, v, 96 - 2 * edge, 1)
    }
    if (it.turning > y0 && it.turning < y1) b.d('#fff3bb', x - 45, it.turning, 90, 1)
    for (let n = 0; n < 14; n++) {
      const v = to - (((n * 47 + time * 30) % (to - from)) | 0)
      if (v > y0 && v < y1) b.d('#ffcc87', x - 36 + ((n * 29) % 74), v, 2, 2)
    }
  },
})

/**
 * World pixels, as agreed with the works above: `top` where their pool ends, `well` the upper edge of the
 * land, `turning` where the two waters meet, `shore` where she is set down.
 */
export const dive = ({ x, top, well, turning, shore }) => ({
  ...way({ from: { x, y: top }, to: { x, y: well } }),
  id: 'long-dive',
  x,
  y: well,
  turning,
  shore,
})
