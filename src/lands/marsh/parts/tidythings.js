import { ink } from '../../../art/brush.js'
import { prompts } from '../../words.js'
import { gnome } from '../../kit/parts/loads/gnome.js'
import { entrust, hand, holderOf } from '../../kit/parts/loads/holders.js'
import { load } from '../../kit/parts/loads/load.js'
import { rest } from '../../kit/parts/loads/rest.js'

// What Stilt has tidied away, each thing in a hollow of its own, and the hollows themselves. Whatever she
// finds missing she fetches back, unless something else lies in its place that does not belong either.
const R = Math.round

/**
 * Where those lie that something else has been given for: `clapper:-5648:132;trumpet:…`. Everything else is
 * back in its hollow when a game is loaded.
 */
function traded(it, w) {
  if (!it.hollow || !w.found.has(it.land.id + '/' + it.hollow)) return
  const spot = it.land.kept.out?.split(';').find((one) => one.startsWith(it.name + ':'))
  if (!spot) return
  const [, x, y] = spot.split(':')
  Object.assign(it, { x: Number(x), y: Number(y) })
}

/** Writes down where they are, while they lie still somewhere. */
export function rememberTraded(land, w) {
  const list = []
  for (const it of treasuresOf(land)) {
    if (it.gone || !w.found.has(land.id + '/' + it.hollow)) continue
    const old = land.kept.out.split(';').find((one) => one.startsWith(it.name + ':'))
    const lies = w.carried !== it && it.land === land && it.under && !holderOf(it)
    if (lies) list.push([it.name, R(it.x), R(it.y)].join(':'))
    else if (old) list.push(old)
  }
  const out = list.join(';')
  if (out !== land.kept.out) land.kept.out = out
}

const clapper = load({
  name: 'clapper',
  returns: false,
  w: 12,
  h: 24,
  paint({ d, disk }) {
    d(ink, 3, 0, 6, 5)
    d('#978677', 4, 1, 4, 1)
    d('#978677', 4, 1, 1, 3)
    d(ink, 4, 4, 4, 12)
    d('#6d6262', 5, 4, 2, 12)
    d('#978677', 5, 4, 1, 12)
    disk(ink, 6, 17, 6)
    disk('#4a4450', 6, 17, 5)
    disk('#6d6262', 5, 16, 3)
    d('#c9b48c', 3, 14, 2, 1)
    for (const y of [7,10]) d('#f9e4ad',4,y,4,1)
    d(ink, 4, 22, 4, 2)
  },
  start(it, w) {
    // Once it hangs in the bell again there is no other.
    if (w.on(it.land, 'bell')) it.gone = true
    else traded(it, w)
  },
})

const door = load({
  name: 'blue-door',
  returns: false,
  start: traded,
  w: 16,
  h: 34,
  paint({ d }) {
    d(ink, 0, 0, 16, 34)
    d('#3b4d7a', 1, 1, 14, 32)
    d('#5f73a8', 1, 1, 1, 32)
    d('#5f73a8', 1, 1, 14, 1)
    for (const v of [4, 18]) {
      d('#28394c', 3, v, 10, 11)
      d('#4b5f8f', 4, v + 1, 9, 10)
      d('#3b4d7a', 5, v + 2, 7, 8)
    }
    d('#ffcc87', 12, 16, 2, 2)
    d('#978677', 0, 5, 1, 4)
    d('#978677', 0, 25, 1, 4)
  },
})

const trumpet = load({
  name: 'trumpet',
  returns: false,
  start: traded,
  w: 16,
  h: 12,
  weight: 0.6,
  paint({ d }) {
    d(ink, -1, 4, 13, 4)
    d('#c57351', 0, 5, 12, 2)
    d('#ffcc87', 0, 5, 12, 1)
    d(ink, 2, 7, 8, 4)
    d('#c57351', 3, 8, 6, 2)
    d('#452b3e', 4, 8, 4, 1)
    for (const u of [4, 6, 8]) {
      d(ink, u, 1, 1, 4)
      d('#fff3bb', u, 1, 1, 1)
    }
    for (let u = 0; u < 5; u++) {
      d(ink, 11 + u, 5 - u, 1, 3 + 2 * u)
      if (u) d(u === 4 ? '#ffcc87' : '#c57351', 11 + u, 6 - u, 1, 1 + 2 * u)
    }
    d('#fff3bb', 14, 3, 1, 2)
  },
})

const costume = load({
  name: 'ghost-costume',
  returns: false,
  start: traded,
  w: 16,
  h: 24,
  weight: 0.5,
  paint({ d }) {
    for (let v = 0; v < 24; v++) {
      const half = R(Math.min(7, 3.5 + v * 0.7))
      const hem = v > 20 ? (v - 20) * 2 : 0
      d(ink, 8 - half - 1, v, 2 * half + 2, 1)
      for (let u = -half; u < half; u++) {
        if (hem && (u + 9) % 6 < hem - 2) continue
        d(u < 3 - v * 0.1 ? '#dff2d2' : '#a9b7a8', 8 + u, v, 1, 1)
      }
    }
    d(ink, 4, 7, 3, 4)
    d(ink, 9, 7, 3, 4)
    d('#9f514b', 9, 16, 4, 4)
    d('#c57351', 9, 16, 4, 1)
  },
})

/** A bundle of cut reeds. Whoever has it on her head is a tussock, as far as herons go. */
export const bundle = (options) => ({
  ...load({
    name: 'reeds',
    w: 16,
    h: 26,
    weight: 0.5,
    floats: true,
    paint({ d }) {
      for (let n = 0; n < 11; n++) {
        const u = -2 + n * 2
        const top = (n * 7) % 9
        const lean = R((n - 5) * 0.5)
        d(['#44634f', '#6f8a5e', '#a9b27a'][n % 3], u + lean, top - 8, 2, 10)
        d(['#44634f', '#6f8a5e', '#a9b27a'][n % 3], u, top + 1, 2, 25 - top)
        if (n % 4 === 1) d('#694459', u + lean, top - 9, 2, 5)
      }
      d(ink, -1, 16, 18, 4)
      d('#9f514b', -1, 17, 18, 2)
      d('#c57351', 0, 17, 8, 1)
    },
  }),
  ...options,
})

/** Osa's iron for muddy boots. It has never belonged anywhere. */
export const scraper = (options) => ({
  ...load({
    name: 'boot-scraper',
    w: 16,
    h: 12,
    weight: 1.2,
    paint({ d }) {
      d(ink, 0, 8, 16, 4)
      d('#4a4450', 1, 9, 14, 2)
      d('#978677', 1, 9, 14, 1)
      for (const u of [1, 12]) {
        d(ink, u - 1, 1, 4, 9)
        d('#6d6262', u, 2, 2, 7)
        d('#978677', u, 2, 1, 7)
      }
      d(ink, 3, 4, 10, 3)
      d('#978677', 3, 5, 10, 1)
      for (const x of [5,9]) d('#f9e4ad',x,4,1,3)
      d('#6d4a3a', 5, 7, 3, 2)
    },
  }),
  ...options,
})

// ---- the hollows

const isLoad = (one) => one.weight !== undefined && !!one.what && !one.gone
const inside = (it, one) => Math.abs(one.x - it.x) < 11 && Math.abs(one.y - it.y) < 10

/** Her own five, wherever they are now. */
export const treasuresOf = (land) => (land.state.treasures ??= land.things.filter((one) => one.treasure))
/** The hollows, from the left to the right. */
export const hollowsOf = (land) =>
  (land.state.hollows ??= land.things.filter((one) => one.kind === hollow))

/** What lies in a hollow now, whoever put it there. */
export function lyingIn(it, w) {
  if (it.has) return it.has
  const mine = treasuresOf(it.land).find((one) => one !== w.carried && !one.gone && inside(it, one))
  return mine ?? w.awake.find((one) => isLoad(one) && one !== w.carried && inside(it, one))
}

/** Puts something of her own back, or keeps what somebody has left instead of it. */
export function layIn(it, w, one) {
  if (one.treasure) return hand(w, one, R(it.x), R(it.y))
  entrust(w, one, it)
  trade(it)
}
// She has something for it that belongs here even less. She will remember that, on a clear day.
function trade(it) {
  if (it.of) it.land.kept.bow = Math.max(1, it.land.kept.bow)
}

const place = rest({ sets: null, keep: true, back: true, takes: () => true })
// The matching brass bands are a pair. Trade in one movement,
// without ever leaving the heron an empty hollow to fill.
function takeInExchange(it, w, one) {
  if (it.of !== 'clapper' || it.has || one.what !== 'boot-scraper') return null
  const owned = lyingIn(it,w)
  return owned?.name === it.of && !holderOf(owned) ? owned : null
}

const hollow = {
  ...place.kind,
  layer: 3,
  reach: 9,
  fast: false,
  seat: (it) => [R(it.x), R(it.y)],
  prompt: () => null,
  wants(it,w,one) {
    if (takeInExchange(it,w,one)) return prompts.swap
    return lyingIn(it,w) || one.what==='reeds' ? null : prompts.place
  },
  use(it, w, h) {
    const one = w.carried
    const clapper=one && takeInExchange(it,w,one)
    if (clapper) {
      w.carried=null
      const result=w.gear.tools.carry.lift(clapper)
      if (result==='locked') w.carried=one
      else {
        layIn(it,w,one)
        w.call('knock',it.x,it.y-10,it,160)
      }
      return result
    }
    if (!one?.treasure) {
      trade(it)
      return place.kind.use(it, w)
    }
    w.carried = null
    h.carry = false
    layIn(it, w, one)
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const half = it.wide / 2
    // Pressed into the twigs, and lined with moss and down. Its near rim covers the foot of what lies in it.
    if (it.of==='clapper' && !it.has && w.carried?.name==='boot-scraper') {
      for (const u of [-3,2]) b.d('#f9e4ad',x+u,y+5,2,3)
    }
    if (it.has && it.of) {
      b.d('#f9e4ad',x-4,y+5,8,2)
      b.d('#d89b53',x-1,y+4,2,4)
    }
    if (!lyingIn(it, w)) {
      b.d('#1b1a2a', x - half + 2, y - 1, 2 * half - 4, 4)
      b.d('#2d2c3d', x - half + 4, y, 2 * half - 8, 2)
    }
    for (let u = -half; u < half; u += 3) {
      const v = R(3 * (1 - (u / half) ** 2))
      b.d('#1b1a2a', x + u, y + v, 4, 3)
      b.d((u * 7) % 5 < 2 ? '#6f8a5e' : '#978677', x + u, y + v - 1, 3, 2)
      if ((u * 11) % 7 === 0) b.d('#dff2d2', x + u + 1, y + v - 2, 2, 1)
    }
    for (const side of [-1, 1])
      b.line('#6d6262', x + side * half, y + 1, x + side * (half + 4), y - 4, 2)
  },
}

/** A place in the nest. `of` is what belongs there, `wide` how wide it is pressed in. */
const dent = (id, of, wide = 22) => ({ ...place, id, kind: hollow, free: true, w: 18, h: 16, of, wide })

const mine = (one, id, home) => ({ ...one, id, hollow: home, treasure: true })
const ownGnome = gnome({ returns: false, start: traded })
/** Where the hollows are, by column and pixels, with what lies there; the last is empty, and just her size. */
export const collection = [
  [217, 8, 'hollow-gnome', mine(ownGnome, 'nest-gnome', 'hollow-gnome')],
  [219, 0, 'hollow-clapper', mine(clapper, 'clapper', 'hollow-clapper')],
  [220, 8, 'hollow-door', mine(door, 'blue-door', 'hollow-door')],
  [223, 5, 'hollow-trumpet', mine(trumpet, 'trumpet', 'hollow-trumpet')],
  [225, 4, 'hollow-costume', mine(costume, 'ghost-costume', 'hollow-costume')],
  [227, 0, 'hollow-hers', null],
].map(([col, dx, id, thing]) => ({ col, dx, thing, dent: dent(id, thing?.id ?? null, thing ? 22 : 40) }))
