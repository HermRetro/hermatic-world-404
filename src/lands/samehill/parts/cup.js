import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { hand, holderOf, load, release } from '../../kit/parts/loads/load.js'
import { east, keepNear, sight, under, west } from '../fold.js'
import { answered, touched } from '../puzzles/answer.js'
import { isRight } from '../puzzles/as-it-was.js'
import { atCup } from './bench-guests.js'
import { seat } from './bench-art.js'
import { homeland } from './find.js'
import { placeIn } from './thrice.js'

// The cup on the end of the bench. Every hill fills it again. In the seventh all the tea of the flood is in it,
// and the snail sits in it up to its little lamp: whoever drinks it empty drains the valley.
const size = 16
/** The middle of the cup stands on the line of the western end of the bench. */
const col = 139
const [wide, high] = [12, 9]
const patience = 12
const R = Math.round
const S = Math.sin
const tea = ['#5c2f3f', '#9f514b', '#c57351', '#ffcc87']
const glaze = ['#fff3e4', '#d9cfd0', '#a79fb3']
const stripe = '#4f79b8'

/** The wall of the cup, also for whoever wants to paint it large. */
function paint({ d }, w, h) {
  const l = (w >> 1) - 5
  d(ink, l - 1, 0, 11, h)
  d(ink, l, h - 1, 9, 1)
  d(ink, l + 9, 2, 4, 5)
  d(glaze[1], l + 9, 3, 3, 3)
  d(ink, l + 9, 4, 2, 1)
  d(glaze[0], l, 1, 9, h - 3)
  d(glaze[1], l + 6, 1, 3, h - 3)
  d(glaze[2], l + 1, h - 2, 7, 1)
  d(stripe, l, 4, 9, 1)
  d(glaze[0], l, 0, 9, 1)
}

/** The same as a hat: its foot on top. */
function upended({ d }, w, h) {
  const l = (w >> 1) - 5
  d(ink, l - 1, 0, 11, h)
  d(ink, l, 0, 9, 1)
  d(ink, l + 9, 2, 4, 5)
  d(glaze[1], l + 9, 3, 3, 3)
  d(ink, l + 9, 4, 2, 1)
  d(glaze[0], l, 2, 9, h - 3)
  d(glaze[1], l + 6, 2, 3, h - 3)
  d(glaze[2], l + 1, 1, 7, 1)
  d(stripe, l, h - 5, 9, 1)
}

const homeX = (land) => land.left + (placeIn(land.kept.hill, col) + 0.5) * size
/** Whether there is something in it that she can drink here. In the last hill it is wanted full. */
const offers = (it) => it.full > 0 && !it.hidden && it.land === homeland(it) && it.land.kept.hill !== 8
const wrong = (it) => homeland(it).kept.hill === 8 && !isRight(homeland(it), 'cup')

function dress(it, w) {
  const { hill, sips } = homeland(it).kept
  it.dressed = hill
  // In the last hill the snail wears it, until it stands here full. It is given to it in eighth.js.
  it.hat = hill === 8 && !isRight(homeland(it), 'cup')
  it.full = it.hat ? 0 : hill === 7 ? 3 - sips : 3
  release(w, it)
  it.homeX = homeX(homeland(it))
  it.x = it.homeX
  it.unseen = 0
  it.warmth = 0
  base.start(it, w)
}

function drink(it, w) {
  const land = homeland(it)
  const { kept } = land
  it.sipped = w.time
  w.noise('bubble', it.x, it.y - 6, { volume: 1.3 })
  w.noise('porcelain', it.x, it.y - 4)
  if (kept.hill !== 7) {
    it.full = 0
    touched(land, w, it)
    return 'operate'
  }
  it.full--
  land.state.lastSip = w.time
  // Once the hill has been answered there is nothing left to say with it.
  kept.sips = Math.min(3, kept.sips + 1)
  w.noise(it.full ? 'pour' : 'water', it.x, it.y, { range: 900, volume: 1.6 })
  if (it.full) w.save()
  else answered(land, w, it)
  return 'operate'
}

function steam(it, b, x, y, w) {
  const now = w.reduced ? 0 : w.time
  const { full } = it
  for (const side of [0, 1])
    for (let v = 0; v < 4 + full * 3; v++) {
      if ((v + R(now * 6) + side * 4) % 9 > 5) continue
      const u = S(v * 0.6 - now * 2.2 + side * 2) * (0.6 + v * 0.1)
      b.d(v < 6 ? '#e6e8e6' : '#a9b4bd', x - 2 + side * 3 + R(u), y - 3 - v)
    }
}

/** All that is to be seen of the snail: its eyes over the brim, its house and the light on it. */
function bather(it, b, x, y, w, t) {
  const top = y - 1 + (3 - it.full)
  const stares = !it.full && w.time - it.sipped < 4
  const sway = w.reduced ? 0 : R(S(t * 1.3))
  b.d(ink, x - 3, top - 3, 6, 4)
  b.d('#c57351', x - 2, top - 2, 4, 3)
  b.d('#ffcc87', x - 2, top - 2, 2, 1)
  b.d('#fff3bb', x, top - 4, 1, 2)
  for (const u of [-5, -3]) {
    const tall = stares ? 4 : 2
    b.d('#a98a94', x + u, top - tall, 1, tall + 1)
    b.d(stares ? '#fff3bb' : ink, x + u + (stares ? 0 : sway), top - tall - 1, 1, 1)
  }
  emit(b.ctx, x, top - 3, 20 + 3 * it.full, undefined, 0.9)
}

const own = load({
  name: 'cup',
  w: wide,
  h: high,
  weight: 0.25,
  returns: false,
  paint: [paint, upended, () => {}],
  live(it, b, w, t, x, y) {
    if (it.hidden) return
    const { state } = homeland(it)
    const top = y - high
    const since = w.time - (it.tapped ?? -2)
    if (since < 0.8) {
      const span = R(w.reduced ? 8 : 5 + since * 18)
      for (const side of [-1, 1]) b.d('#ffcc87', x + side * span, top - 3, 2, 5)
    }
    if (it.full) {
      b.d(tea[1], x - 5, top, 9, 1)
      b.d(tea[3], x - 4 + (w.reduced ? 0 : R(1.5 + 1.5 * S(t * 2))), top, 3, 1)
      steam(it, b, x, top, w)
    } else if (it.pose !== 1) {
      // One looks down to its bottom, where a ring of tea has dried.
      b.d('#3c2539', x - 4, top + 1, 7, 2)
      b.d(tea[1], x - 3, top + 2, 5, 1)
    }
    // It stays in its bath, also over the foldline, until the cup is out of sight.
    if (it.dressed === 7) bather(it, b, x, top, w, t)
    const { fright = -9 } = state
    const rattled = w.time - fright
    if (rattled > 0.12 && rattled < 0.6 && !w.reduced) b.d(glaze[0], x + 6, top - 2, 1, 1)
  },
})
const base = own.kind

const kind = {
  ...base,
  always: true,
  ringed: true,
  // A struck cup answers in the key of how full it is. In the flood
  // the same ripple runs along the great rim behind it.
  touchedBy: {
    ...base.touchedBy,
    fork(it, w) {
      w.play(it, 4 - it.full, { name: 'glass-note', range: 300, up: 6 })
      it.tapped = w.time
      if (it.land.kept.hill === 7 && offers(it)) return drink(it, w)
      touched(it.land, w, it)
    },
  },
  acceptsTool(it, w, tool) {
    if (!base.acceptsTool(it, w) || it.hidden) return false
    return tool !== 'fork' || w.time - (it.tapped ?? -1) > 0.45
  },
  reach: 12,
  // She drinks before she sits down, and sits down before she carries it away. Where it stands wrong in the last
  // hill she takes it first, or the bench would never give it back.
  first: (it) => (offers(it) || it.pose === 1 || wrong(it) ? 6 : -3),
  start(it, w) {
    it.sipped = -9
    it.hidden = false
    dress(it, w)
  },
  step(it, w, dt) {
    const land = homeland(it)
    base.step(it, w, dt)
    if (w.carried === it) {
      it.unseen = 0
      // Whoever carries it into the seventh hill has all of the tea on her head.
      if (it.dressed !== 7 && land.kept.hill === 7 && !land.kept.answered) {
        it.dressed = 7
        it.full = 3 - land.kept.sips
      }
      return
    }
    const h = w.hero
    const far = (x) => Math.abs(x - h.x) > sight || Math.abs(it.y - h.y) > 13 * size
    if (it.dressed !== land.kept.hill && far(it.x) && far(homeX(land))) return dress(it, w)
    it.pose = it.hidden ? 2 : holderOf(it) ? 1 : 0
    if (holderOf(it)) return void (it.unseen = 0)
    keepNear(it, w)
    const place = (it.x - land.left) / size
    const inside = place >= west - 20 && place < east + 20 && it.y < land.top + under * size
    it.unseen = !inside && far(it.x) ? it.unseen + dt : 0
    if (it.unseen > patience) dress(it, w)
  },
  prompt(it, w) {
    if (it.hidden || (it.under?.name === 'bench' && !atCup(it, w.hero))) return null
    return offers(it) ? 'Drink' : base.prompt(it)
  },
  use: (it, w, h) => (offers(it) ? drink(it, w) : base.use(it, w, h)),
  // Down on the seat of the bench, at its left end, wherever the bench is.
  onBench(it, w, bench) {
    w.gear.tools.carry.lay(w.hero)
    hand(w, it, bench.x - size, bench.y - seat)
    w.noise('porcelain', it.x, it.y)
    return 'drop'
  },
}

/** `it.full` is how much tea is in it, 0 to 3. Whoever takes it away for a while sets `it.hidden`. */
export const cup = at(col, 19, { ...own, kind, id: 'cup', free: true, dy: -seat })
