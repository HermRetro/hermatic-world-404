import { ink, plum, violet, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../paint/decor.js'
import { mouthX, mouthY, lengthOf, currents, pace } from '../gear/cable.js'

// Everything the link cable goes into. A socket gives something or takes
// something, and the cable and the brass pipes in the walls carry it from one
// to the next. No socket knows what it is good for: that is a signal.
const brass = ['#ffb27e', '#c57351', '#9f514b', '#6d3945']
const dim = '#242644'
const glass = ['#a9d3d8', '#4f8f9e', '#24476b']
const S = Math.sin
const R = Math.round

// ---- what runs through ----

// Current from a battery reaches this many sockets on. It counts its steps, so
// a ring of pipes cannot keep itself alive.
const farthest = 12

function settle(it, w) {
  for (const id of [it.to ?? []].flat()) {
    const other = named(it, id)
    it.mates.push(other)
    other.mates.push(it)
  }
  if (it.on) it.host = named(it, it.on)
  it.settled = true
  follow(it, w)
}

function named(it, id) {
  const other = it.land.things.find((one) => one.name === id)
  if (!other) throw Error(it.id + ' is joined to ' + id + ', which is not in this land')
  return other
}

// Bolted to a lift, a crate or a carriage, a socket goes wherever that goes.
function follow(it, w) {
  if (!it.host) return
  if (it.host.gone) return w.remove(it)
  it.x = it.host.x + (it.dx ?? 0)
  it.y = it.host.y + (it.dy ?? 0)
}

const suits = (it, what, name) =>
  it.takes === true || it.takes === what || (name !== undefined && it.takes === name)

function charge(it, w) {
  const live = it.gives && w.meets(it) && !(it.dozing > 0.5)
  let steps = live && it.gives === 'power' ? 0 : Infinity
  for (const other of it.mates) steps = Math.min(steps, other.hops + 1)
  const far = w.gear.tools.cable.far(it)
  if (far) steps = Math.min(steps, far.hops + 1)
  it.hops = steps > farthest ? Infinity : steps
  it.live = live
  it.charge = it.hops < Infinity ? 'power' : live ? it.gives : null
}

/** Sends one sound or one knock of water on its way from a socket. */
function send(it, w, message, from = null) {
  if (message.steps > farthest) return
  const next = { ...message, steps: message.steps + 1 }
  if (from && suits(it, message.what, message.name)) {
    it.fedUntil = w.time + (it.holds ?? (message.what === 'water' ? 1.9 : 0.8))
    it.heard = message
    it.look.voice?.(it, w, message)
  }
  for (const other of it.mates) if (other !== from) send(other, w, next, it)
  const far = w.gear.tools.cable.far(it)
  if (far && far !== from) it.sent.push({ ...next, at: w.time, far })
}

function deliver(it, w) {
  while (it.sent.length) {
    const message = it.sent[0]
    if ((w.time - message.at) * pace < lengthOf(it, message.far)) return
    it.sent.shift()
    if (w.gear.tools.cable.far(it) === message.far) send(message.far, w, message, it)
  }
}

const jack = {
  reach: 15,
  layer: -1,
  start(it) {
    it.mates = []
    it.sent = []
    it.settled = false
    it.host = it.charge = it.heard = null
    it.hops = Infinity
    it.live = it.fed = false
    it.fedUntil = it.beat = it.warm = it.turn = it.dozing = 0
  },
  step(it, w, dt) {
    if (!it.settled) settle(it, w)
    follow(it, w)
    w.gear.tools.cable.strain(it)
    charge(it, w)
    if (it.gives === 'water' && it.live && w.time >= it.beat) {
      it.beat = w.time + 1.4
      send(it, w, { what: 'water', name: 'knock', steps: 0 })
    }
    deliver(it, w)
    const fed = w.time < it.fedUntil || (it.hops > 0 && it.hops < Infinity && suits(it, 'power'))
    if (it.takes && fed !== it.fed) {
      it.fed = fed
      if (fed) w.noise('hum', mouthX(it), mouthY(it))
      if (it.sets) w.set(it.land, it.sets, fed, it.keeps)
    }
    // Lamps and wheels need a moment to come up and to die down.
    it.warm += ((it.fed || it.charge === 'power' ? 1 : 0) - it.warm) * Math.min(1, dt * 7)
    it.look.step?.(it, w, dt)
  },
  hear(it, w, sound) {
    if (sound.by?.kind === jack || sound.by?.kind === overhead) return
    it.look.hear?.(it, w, sound)
    if (it.gives === 'sound' && it.live) send(it, w, { what: 'sound', name: sound.name, steps: 0 })
  },
  prompt: (it, w) => w.gear.tools.cable.offer(it, w.hero) ?? it.look.word ?? null,
  use(it, w, h) {
    const { cable } = w.gear.tools
    if (cable.offer(it, h)) return cable.plug(it, h)
    return it.look.tap(it, w)
  },
  light: (it) => (it.warm > 0.3 ? { x: mouthX(it), y: mouthY(it), radius: 34 * it.warm } : null),
  paint(it, b, w, t) {
    for (const id of [it.to ?? []].flat()) {
      const other = it.mates.find((one) => one.name === id)
      if (other) pipe(b, it, other, w)
    }
    it.look.paint(it, b, w, t)
    if (it.warm > 0.1) emit(b.ctx, mouthX(it), mouthY(it), 26, undefined, 0.8 * it.warm)
  },
}
/** @type {typeof jack & { sign?: any }} */
const overhead = { ...jack, sign: { x: 0, y: 62 } }

// ---- how sockets look ----

const mouth = [
  '..kkkkk..',
  '.kaabbbk.',
  'kaakkkbbk',
  'kakkkkkbk',
  'kbkskskck',
  'kbkkkkkck',
  'kbbkkkcck',
  '.kbcccck.',
  '..kkkkk..',
]
const tones = { k: ink, a: '#ffcc87', b: brass[1], c: brass[2], s: '#d48a59' }

function stamp(b, rows, map, x, y) {
  for (const [j, row] of rows.entries())
    for (let i = 0; i < row.length; i++) if (map[row[i]]) b.d(map[row[i]], x + i, y + j)
}
const brassMouth = still(9, 9, (b) => stamp(b, mouth, tones, 0, 0))

/** The brass ring every plug fits, with a glint in its slots while current is on it. */
function socketAt(b, it, w) {
  const x = R(mouthX(it))
  const y = R(mouthY(it))
  brassMouth(b.ctx, x + 0.5, y + 5)
  const live = it.charge ?? (it.fed ? (it.heard?.what ?? 'power') : null)
  if (!live) return
  const pulse = w.reduced || S(w.time * 5 + it.x) > -0.4
  const [core, halo] = currents[live]
  b.d(pulse ? core : halo, x - 1, y, 1, 1)
  b.d(pulse ? core : halo, x + 1, y, 1, 1)
  b.d(halo, x, y + 5, 1, 1)
}

function box(b, x, y, w, h, [light, face, shade, dark] = brass) {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(face, x, y, w, h)
  b.d(light, x, y, w, 1)
  b.d(shade, x, y + h - 2, w, 2)
  b.d(shade, x + w - 2, y + 1, 2, h - 1)
  b.d(dark, x + w - 1, y + 2, 1, h - 2)
}
const rivet = (b, x, y) => {
  b.d(brass[3], x, y, 2, 2)
  b.d(cream, x, y, 1, 1)
}

const steel = ['#8d88a8', violet, plum, dim]

// On a short iron post of its own.
const postArt = still(22, 34, (b) => {
  b.d(ink, 4, 30, 14, 4)
  b.d(violet, 5, 30, 12, 1)
  b.d(plum, 5, 31, 12, 2)
  b.d(ink, 8, 16, 6, 15)
  b.d(plum, 9, 16, 4, 14)
  b.d(violet, 9, 16, 1, 14)
  b.d('#8d88a8', 9, 24, 3, 1)
  box(b, 3, 3, 16, 15)
  b.d(peach, 3, 3, 16, 1)
  for (const x of [4, 16]) for (const y of [5, 15]) rivet(b, x, y - 1)
})

// Screwed to the wall, with its wires in a thin tube down to the floor.
const plateArt = still(20, 32, (b) => {
  b.d(ink, 8, 18, 4, 14)
  b.d(brass[2], 9, 18, 2, 14)
  b.d(brass[1], 9, 18, 1, 14)
  b.d(ink, 6, 26, 8, 4)
  b.d(brass[1], 7, 27, 6, 2)
  b.d(peach, 7, 27, 5, 1)
  box(b, 3, 3, 14, 17, steel)
  b.d(ink, 3, 3, 1, 1)
  b.d(ink, 16, 3, 1, 1)
  for (const x of [5, 13]) for (const y of [5, 17]) b.d('#c3bfd6', x, y, 1, 1)
})

// Out of the roof on an iron stem.
const hangArt = still(20, 26, (b) => {
  b.d(ink, 4, 0, 12, 4)
  b.d(plum, 5, 0, 10, 3)
  b.d('#8d88a8', 6, 1, 1, 1)
  b.d('#8d88a8', 13, 1, 1, 1)
  b.d(ink, 7, 3, 6, 7)
  b.d(plum, 8, 3, 4, 7)
  b.d(violet, 8, 3, 1, 7)
  box(b, 3, 8, 14, 13)
  b.d(peach, 3, 8, 14, 1)
  b.d(ink, 5, 22, 10, 2)
  b.d(brass[3], 6, 22, 8, 1)
})

// Only a bolted flange, for the side of something that moves.
const bareArt = still(15, 15, (b) => {
  box(b, 1, 1, 13, 13, steel)
  for (const x of [2, 12]) for (const y of [2, 12]) b.d('#c3bfd6', x, y, 1, 1)
})

// Two glass jars on a tray, joined on top by a copper bow.
const batteryArt = still(40, 46, (b) => {
  b.d(ink, 1, 38, 38, 8)
  b.d('#6d3945', 2, 39, 36, 5)
  b.d('#9f514b', 2, 39, 36, 2)
  b.d(peach, 2, 39, 36, 1)
  b.d(ink, 5, 44, 5, 2)
  b.d(ink, 30, 44, 5, 2)
  for (const x of [4, 25]) {
    b.d(ink, x - 1, 17, 13, 22)
    b.d(glass[2], x, 18, 11, 20)
    b.d('#1c3357', x, 30, 11, 8)
    b.d(glass[1], x, 18, 1, 20)
    b.d(glass[0], x + 1, 20, 1, 9)
    b.d(glass[0], x + 1, 31, 1, 3)
    b.d(brass[3], x + 4, 20, 3, 15)
    b.d(brass[1], x + 4, 20, 1, 15)
    box(b, x - 1, 13, 13, 5)
  }
  b.d(ink, 8, 5, 3, 9)
  b.d(ink, 29, 5, 3, 9)
  b.d(brass[1], 9, 5, 1, 8)
  b.d(brass[1], 30, 5, 1, 8)
  b.d(ink, 9, 3, 22, 3)
  b.d(brass[0], 10, 4, 20, 1)
  b.d(ink, 17, 20, 6, 18)
  box(b, 14, 21, 12, 13)
})

const dynamoArt = still(56, 44, (b) => {
  b.d(ink, 2, 36, 52, 8)
  b.d(plum, 3, 37, 50, 5)
  b.d(violet, 3, 37, 50, 1)
  for (const x of [6, 48]) b.d('#8d88a8', x, 39, 2, 2)
  // The drum, wound with copper, held by two iron cheeks.
  b.d(ink, 23, 10, 28, 27)
  b.d(brass[3], 24, 11, 26, 25)
  for (let x = 25; x < 49; x += 3) {
    b.d(brass[2], x, 12, 2, 23)
    b.d(brass[1], x, 13, 2, 10)
    b.d(brass[0], x, 14, 1, 5)
  }
  for (const x of [22, 47]) box(b, x, 9, 5, 28, steel)
  b.d(ink, 28, 5, 18, 5)
  b.d(brass[2], 29, 6, 16, 4)
  b.d(peach, 29, 6, 16, 1)
  box(b, 30, 16, 15, 14)
})

// The flywheel is drawn at eight angles by plotting its spokes.
const wheels = Array.from({ length: 8 }, (_, n) =>
  still(27, 27, (b) => {
    b.disk(ink, 13, 13, 13)
    b.disk(brass[1], 13, 13, 12)
    b.disk(brass[3], 13, 13, 10)
    b.disk(ink, 13, 13, 9)
    for (let y = -12; y <= 12; y++)
      for (let x = -12; x <= 12; x++)
        if (Math.hypot(x, y) > 11 && Math.hypot(x, y) < 12.4 && y + x * 0.6 < -4)
          b.d(peach, 13 + x, 13 + y)
    for (let k = 0; k < 3; k++) {
      const a = (n / 8 + k) * (Math.PI / 3)
      const dx = Math.cos(a) * 9
      const dy = S(a) * 9
      b.line(brass[2], 13 - dx, 13 - dy, 13 + dx, 13 + dy, 2)
    }
    b.disk(ink, 13, 13, 4)
    b.disk(brass[1], 13, 13, 3)
    b.d(cream, 12, 11, 2, 1)
  }),
)

const tankArt = still(62, 46, (b) => {
  b.d(ink, 4, 40, 8, 6)
  b.d(ink, 50, 40, 8, 6)
  b.d(brass[3], 5, 41, 6, 4)
  b.d(brass[3], 51, 41, 6, 4)
  b.d(ink, 1, 8, 60, 34)
  b.d(brass[3], 2, 9, 58, 32)
  b.d(ink, 5, 12, 40, 26)
  b.d('#16365c', 6, 13, 38, 24)
  b.d('#1f4f74', 6, 13, 38, 9)
  b.d(glass[1], 6, 15, 38, 1)
  b.d('#23344f', 6, 33, 38, 4)
  for (const [x, w] of [
    [8, 6],
    [19, 4],
    [31, 9],
  ])
    b.d('#3d4f6e', x, 33, w, 2)
  // Weed, a pebble or two, and a small flowerpot nobody lives in.
  for (const x of [10, 12, 38]) b.line('#2f8f83', x, 33, x + 1, 25 + (x % 3) * 2)
  b.d(brass[2], 24, 30, 5, 4)
  b.d(brass[1], 23, 29, 7, 1)
  for (const y of [8, 39]) {
    b.d(brass[1], 2, y, 58, 2)
    b.d(peach, 2, y, 58, 1)
  }
  for (const x of [2, 44, 58]) {
    b.d(brass[2], x, 9, 2, 31)
    b.d(brass[0], x, 9, 1, 31)
  }
  b.d(ink, 47, 11, 11, 28)
  b.d(brass[2], 48, 12, 9, 26)
  b.d(brass[1], 48, 12, 9, 5)
  for (const x of [3, 45, 59]) for (const y of [12, 36]) b.d(cream, x - 1, y, 1, 1)
  // A lid that never quite closed.
  b.d(ink, 12, 3, 28, 6)
  b.d(brass[2], 13, 4, 26, 4)
  b.d(peach, 13, 4, 26, 1)
  b.d(ink, 23, 0, 7, 4)
  b.d(brass[1], 24, 1, 5, 2)
})

const bellArt = still(34, 50, (b) => {
  b.d(ink, 9, 45, 16, 5)
  b.d('#6d3945', 10, 46, 14, 3)
  b.d(peach, 10, 46, 14, 1)
  b.d(ink, 14, 24, 6, 22)
  b.d('#6d3945', 15, 24, 4, 22)
  b.d('#9f514b', 15, 24, 1, 22)
  // A board, two gongs, and the little hammer between them.
  b.d(ink, 4, 7, 26, 29)
  b.d('#6d3945', 5, 8, 24, 27)
  b.d('#9f514b', 5, 8, 24, 2)
  b.d(peach, 5, 8, 24, 1)
  b.d('#4b2a3d', 5, 20, 24, 1)
  for (const x of [10, 24]) {
    b.disk(ink, x, 12, 7)
    b.disk(brass[2], x, 12, 6)
    b.disk(brass[1], x, 11, 5, 4)
    b.d(peach, x - 3, 8, 4, 1)
    b.d(cream, x - 3, 9, 2, 1)
    b.d(ink, x, 12, 1, 1)
  }
  b.d(ink, 15, 15, 5, 4)
})

const hornArt = still(38, 54, (b) => {
  b.d(ink, 11, 49, 16, 5)
  b.d(plum, 12, 50, 14, 3)
  b.d(violet, 12, 50, 14, 1)
  b.d(ink, 16, 34, 6, 16)
  b.d(plum, 17, 34, 4, 16)
  b.d(violet, 17, 34, 1, 16)
  box(b, 12, 29, 14, 13)
  // The throat bends up and opens like a morning glory.
  for (let i = 0; i < 24; i++) {
    const u = i / 23
    const wide = R(2 + 13 * u ** 2.4)
    const y = 29 - i
    const x = 19 - R(5 * S(u * 2.4))
    b.d(ink, x - wide - 1, y, 2 * wide + 3, 1)
    b.d(brass[2], x - wide, y, 2 * wide + 1, 1)
    b.d(brass[1], x - wide, y, wide + 1, 1)
    b.d(brass[0], x - wide + 1, y, Math.max(1, wide >> 1), 1)
  }
  b.disk(ink, 15, 6, 16, 5)
  b.disk(peach, 15, 6, 15, 4)
  b.disk(brass[2], 15, 6, 13, 3)
  b.disk('#372946', 15, 7, 9, 2)
})

// A plain picture with a mouth in it.
const plain = (art, w, h, at) => ({
  w,
  h,
  mouth: at,
  paint(it, b, w) {
    art(b.ctx, it.x, it.y)
    socketAt(b, it, w)
  },
})

const eelTones = ['#17304d', '#5fb7a2', '#d9f7c4']
/** @type {Record<string, any>} */
const looks = {
  post: plain(postArt, 18, 34, [0, -24]),
  plate: plain(plateArt, 18, 30, [0, -21]),
  bare: plain(bareArt, 14, 14, [0, -8]),
  hang: plain((ctx, x, y) => hangArt(ctx, x, y + 26), 18, 22, [0, 14]),

  battery: {
    ...plain(batteryArt, 38, 44, [0, -19]),
    paint(it, b, w) {
      const x = R(it.x)
      const y = R(it.y)
      batteryArt(b.ctx, x, y)
      if (it.live) {
        // Slow bubbles, and a glow that has settled at the bottom of the jars.
        for (const [n, at] of [-14, 7].entries()) {
          b.d('#5fb7a2', x + at, y - 13, 7, 4)
          b.d('#d9f7c4', x + at + 1, y - 13, 4, 1)
          const rise = w.reduced ? 6 : (w.time * 9 + n * 8) % 17
          b.d('#d9f7c4', x + at + 1 + (n ? 0 : 4), y - 11 - rise, 1, 1)
        }
        emit(b.ctx, x, y - 14, 30, undefined, 0.5)
      }
      socketAt(b, it, w)
    },
  },

  generator: {
    ...plain(dynamoArt, 50, 42, [10, -21]),
    step(it, w, dt) {
      it.rate = (it.rate ?? 0) + ((it.live ? 1 : 0) - (it.rate ?? 0)) * Math.min(1, dt * 1.5)
      it.turn += it.rate * dt * (w.reduced ? 2 : 13)
    },
    paint(it, b, w) {
      dynamoArt(b.ctx, it.x, it.y)
      wheels[Math.floor(it.turn) % 8](b.ctx, it.x - 14, it.y - 5)
      socketAt(b, it, w)
    },
  },

  // It dozes when it is left in peace, and then nothing comes out of it.
  eel: {
    ...plain(tankArt, 60, 44, [22, -20]),
    word: 'Tap',
    tap(it, w) {
      rouse(it, w)
      w.noise('tap', it.x, it.y - 20)
      return 'operate'
    },
    hear: rouse,
    step(it, w, dt) {
      const h = w.hero
      const peace = w.quiet > 0.9 && Math.hypot(h.x - it.x, h.y - it.y) < 130
      it.calm = peace ? (it.calm ?? 0) + dt : 0
      if (it.calm > 1.5) it.dozing = Math.min(1, it.dozing + dt * 0.8)
      it.turn += dt * (1 - it.dozing * 0.8) * (it.charge ? 1 : 0.5)
    },
    paint(it, b, w) {
      tankArt(b.ctx, it.x, it.y)
      eel(it, b, w)
      socketAt(b, it, w)
    },
  },

  bell: {
    ...plain(bellArt, 28, 46, [0, -21]),
    word: 'Ring',
    tap(it, w) {
      strike(it, w)
      send(it, w, { what: 'sound', name: 'bell', steps: 0 })
      return 'bell'
    },
    // A sound makes it strike once, current keeps it ringing.
    voice: (it, w) => strike(it, w),
    step(it, w) {
      const running = it.hops > 0 && it.hops < Infinity
      if (running && it.fed && w.time - (it.struck ?? -9) > 1.3) strike(it, w)
    },
    paint(it, b, w) {
      bellArt(b.ctx, it.x, it.y)
      const x = R(it.x)
      const y = R(it.y)
      const since = w.time - (it.struck ?? -9)
      const way = since < 0.5 && !w.reduced ? (Math.floor(since * 12) % 2 ? 1 : -1) : 0
      b.line(ink, x, y - 33, x + way * 3, y - 40, 2)
      b.d(peach, x + way * 3 - 1, y - 42, 3, 3)
      socketAt(b, it, w)
    },
  },

  // Whatever is said to one of these comes out of the other.
  horn: {
    ...plain(hornArt, 32, 50, [0, -18]),
    voice(it, w, { name }) {
      it.spoke = w.time
      w.call(name, it.x - 4, it.y - 48, it, 300)
    },
    paint(it, b, w) {
      hornArt(b.ctx, it.x, it.y)
      const age = w.time - Math.max(it.spoke ?? -9, it.sent.at(-1)?.at ?? -9)
      if (age < 0.7) {
        const n = w.reduced ? 1 : Math.floor(age * 8) % 3
        for (const side of [-1, 1]) {
          const x = R(it.x) - 4 + side * (17 + n * 3)
          b.d(currents.sound[1], x, R(it.y) - 53 - n, 1, 5 + 2 * n)
          b.d(currents.sound[0], x + side, R(it.y) - 52 - n, 1, 3 + 2 * n)
        }
      }
      socketAt(b, it, w)
    },
  },
}

function rouse(it, w) {
  if (it.dozing > 0.5) w.puff({ x: it.x - 6, y: it.y - 24, count: 5, colors: eelTones, gravity: -20 })
  it.dozing = it.calm = 0
}

function strike(it, w) {
  it.struck = w.time
  w.call('bell', it.x, it.y - 38, it, 300)
}

function eel(it, b, w) {
  const x = R(it.x) - 25
  const y = R(it.y) - 33
  const wake = 1 - it.dozing
  const u = it.turn * 0.35
  const way = Math.floor(u) % 2 ? -1 : 1
  const along = way > 0 ? u % 1 : 1 - (u % 1)
  const head = 11 + along * 21
  const beat = w.reduced ? 0 : it.turn * 7
  for (let i = 12; i >= 0; i--) {
    const px = R(x + Math.max(1, Math.min(35, head - way * i * 1.7)))
    const py = R(y + 9 + it.dozing * 9 + 2.6 * wake * S(beat - i * 0.75) + i * 0.08)
    const thick = i > 10 ? 1 : i > 7 ? 2 : 3
    b.d(eelTones[0], px - 1, py - 1, 3, thick + 2)
    b.d(eelTones[1], px, py, 2, thick)
    if (i % 3 === 0 && it.charge && wake > 0.5) b.d(eelTones[2], px, py, 1, 1)
  }
  const hx = R(x + head + way * 2)
  const hy = R(y + 9 + it.dozing * 9 + 2.6 * wake * S(beat))
  b.d(eelTones[1], hx - 1, hy - 1, 4, 4)
  b.d(it.dozing > 0.5 ? eelTones[0] : cream, hx + (way > 0 ? 1 : 0), hy, it.dozing > 0.5 ? 2 : 1, 1)
  if (it.charge && wake > 0.5) emit(b.ctx, x + head, hy, 28, undefined, 0.45)
}

// ---- brass in the walls ----

// Up out of one socket, along above them both, and down into the other.
function pipe(b, from, to, w) {
  const x0 = R(mouthX(from))
  const x1 = R(mouthX(to))
  const y0 = R(mouthY(from))
  const y1 = R(mouthY(to))
  const top = Math.min(y0, y1) - from.up
  const live = from.charge === 'power' && to.charge === 'power'
  const wide = (x, y, w) => {
    b.d(ink, x, y - 4, w, 8)
    b.d(brass[1], x, y - 3, w, 6)
    b.d(brass[0], x, y - 3, w, 2)
    b.d(brass[3], x, y + 1, w, 2)
  }
  const tall = (x, y, h) => {
    b.d(ink, x - 4, y, 8, h)
    b.d(brass[1], x - 3, y, 6, h)
    b.d(brass[0], x - 3, y, 2, h)
    b.d(brass[3], x + 1, y, 2, h)
  }
  const [l, r] = x0 < x1 ? [x0, x1] : [x1, x0]
  tall(x0, top, y0 - top - 7)
  tall(x1, top, y1 - top - 7)
  if (r - l > 6) wide(l, top, r - l)
  for (const x of [l, r]) {
    b.d(ink, x - 6, top - 6, 12, 12)
    b.d(brass[2], x - 5, top - 5, 10, 10)
    b.d(brass[1], x - 5, top - 5, 8, 7)
    b.d(peach, x - 5, top - 5, 9, 1)
    b.d(brass[3], x - 1, top - 1, 2, 2)
  }
  // Collars, and between them small windows in which the current shows.
  const phase = w.reduced ? 0 : Math.floor(w.time * 5)
  for (let x = l + 30, n = 0; x < r - 14; x += 42, n++) {
    b.d(ink, x - 3, top - 5, 6, 10)
    b.d(brass[2], x - 2, top - 4, 4, 8)
    b.d(peach, x - 2, top - 4, 4, 1)
    if (x + 24 >= r - 8) continue
    b.d(ink, x + 15, top - 2, 9, 4)
    const on = live && (x0 < x1 ? n - phase : n + phase) % 3 !== 0
    b.d(on ? currents.power[1] : dim, x + 16, top - 1, 7, 2)
    if (on) b.d(currents.power[0], x + 18, top - 1, 3, 1)
  }
  for (const [x, y] of [
    [x0, y0],
    [x1, y1],
  ]) {
    for (let v = top + 40; v < y - 20; v += 46) {
      b.d(ink, x - 5, v - 3, 10, 6)
      b.d(brass[2], x - 4, v - 2, 8, 4)
      b.d(peach, x - 4, v - 2, 8, 1)
    }
  }
}

/**
 * Something the link cable goes into. E plugs in, E at a second one joins the two.
 *
 * gives  'power', 'sound' (whatever is heard near it), or 'water' (a knock every 1.4 s);
 *        only while `when` holds
 * takes  true for anything, 'power', 'sound', 'water', or the name of one sound: 'bell', 'tune:…'
 * sets   the signal that is on while it is fed; with `keeps: true` it stays on for good
 * holds  seconds a single sound or knock counts as fed (0.8 for sounds, 1.9 for water)
 * to     id, or ids, of sockets a brass pipe joins it to; current runs both ways
 * up     how high that pipe climbs above the higher of the two, 26 px
 * on     id of a thing it is bolted to and moves with; `dx`, `dy` from that thing's foot. With
 *        `hang: true` and `look: 'bare'` she can throw the plug up to it
 * look   'post' stands on the ground, 'plate' is screwed to the wall behind, 'bare' is a flange
 *        for the side of something, 'battery', 'generator' (turns while its `when` holds), 'eel'
 *        (falls asleep when she sits still beside it, wakes at any sound), 'bell', 'horn'
 * hang   out of the roof instead; she throws the plug up to 142 px and can swing from it
 *
 * Two sockets can be joined when they lie at most 144 px apart, nine squares.
 * @param {any} [options]
 */
export function socket({ look, hang = false, up = 26, ...more } = {}) {
  const chosen = looks[look ?? (hang ? 'hang' : 'post')]
  if (!chosen) throw Error('no socket looks like ' + look)
  const { w, h } = chosen
  const place = more.on ? { free: true } : {}
  return {
    kind: hang ? overhead : jack,
    w,
    h,
    ...(hang && { hang, reach: 150 }),
    ...place,
    look: chosen,
    mouth: chosen.mouth,
    up,
    ...more,
  }
}

// ---- a place to swing from ----

const rings = {
  ...jack,
  ring: true,
  sign: { x: 0, y: 56 },
  step(it, w, dt) {
    if (!it.settled) settle(it, w)
    follow(it, w)
    w.gear.tools.cable.strain(it)
    const held = w.gear.tools.cable.hanging === it
    const lean = held ? Math.max(-3, Math.min(3, (w.hero.x - mouthX(it)) / 22)) : 0
    it.lean = (it.lean ?? 0) + (lean - (it.lean ?? 0)) * Math.min(1, dt * 9)
    if (held === it.fed) return
    it.fed = held
    if (it.sets) w.set(it.land, it.sets, held, it.keeps)
  },
  hear: null,
  light: null,
  prompt: (it, w) => w.gear.tools.cable.offer(it, w.hero),
  paint(it, b, w) {
    const { stand, side = 1 } = it
    const x = R(it.x)
    const y = R(it.y)
    if (stand) gallows(b, x, y, stand, side)
    else if (!it.on) eyebolt(b.ctx, x, y + 9)
    hoop(b, R(mouthX(it) + (w.reduced ? 0 : (it.lean ?? 0))), R(mouthY(it)))
  },
}
rings.use = jack.use

const eyebolt = still(18, 9, (b) => {
  b.d(ink, 1, 0, 16, 4)
  b.d(plum, 2, 0, 14, 3)
  b.d(violet, 2, 0, 14, 1)
  b.d(peach, 4, 1, 1, 1)
  b.d(peach, 13, 1, 1, 1)
  b.d(ink, 6, 3, 6, 6)
  b.d(violet, 7, 3, 4, 5)
  b.d('#8d88a8', 7, 3, 1, 5)
})

function hoop(b, x, y) {
  b.d(ink, x - 5, y - 7, 10, 14)
  b.d(ink, x - 7, y - 5, 14, 10)
  b.d(brass[1], x - 4, y - 6, 8, 12)
  b.d(brass[1], x - 6, y - 4, 12, 8)
  b.d(peach, x - 4, y - 6, 7, 1)
  b.d(brass[0], x - 6, y - 4, 1, 6)
  b.d(brass[3], x - 3, y + 5, 7, 1)
  b.d(brass[3], x + 5, y - 2, 1, 6)
  b.d(ink, x - 3, y - 4, 6, 8)
  b.d(ink, x - 4, y - 3, 8, 6)
  b.d('#1b2242', x - 2, y - 3, 4, 6)
  b.d('#1b2242', x - 3, y - 2, 6, 4)
}

// A mast with an arm, for places without a roof.
function gallows(b, x, y, tall, side) {
  b.d(ink, x - 9, y - 5, 18, 6)
  b.d('#6d3945', x - 8, y - 4, 16, 4)
  b.d(peach, x - 8, y - 4, 16, 1)
  b.d(ink, x - 4, y - tall, 8, tall - 4)
  b.d('#694459', x - 3, y - tall + 1, 6, tall - 5)
  b.d('#9f514b', x - 3, y - tall + 1, 2, tall - 5)
  b.d(peach, x - 4, y - tall, 8, 1)
  for (let v = 26; v < tall - 20; v += 31) {
    b.d(ink, x - 5, y - v, 10, 4)
    b.d('#ee9b68', x - 5, y - v, 10, 1)
  }
  const l = side > 0 ? x - 6 : x - 30
  b.d(ink, l, y - tall + 5, 36, 7)
  b.d('#6d3945', l + 1, y - tall + 6, 34, 5)
  b.d('#9f514b', l + 1, y - tall + 6, 34, 2)
  b.d(peach, l + 1, y - tall + 6, 34, 1)
  for (let i = 0; i < 13; i++) {
    b.d(ink, x + side * (4 + i) - 1, y - tall + 25 - i, 4, 3)
    b.d('#9f514b', x + side * (4 + i), y - tall + 25 - i, 2, 2)
  }
  b.d(ink, x + side * 24 - 2, y - tall + 11, 4, 5)
  b.d(violet, x + side * 24 - 1, y - tall + 11, 2, 5)
}

/**
 * A ring to swing from: E throws the cable over it, from up to 142 px below.
 *
 * It hangs from the roof. With `stand: 150` it hangs from the arm of a mast that high instead,
 * on the right of it, or on the left with `side: -1`. `on` bolts it under something that moves.
 * `sets` is a signal that is on while she hangs there, so her weight can pull something.
 *
 * How far she comes, in squares, when she lets go near the end of a swing. `far` is counted from
 * right under the ring to where her feet are back at the height they have hanging still, `up` is
 * how high above that they get on the way:
 *
 *   cable px     once back and forth     swung up fully (5 s)
 *         48     far  6.7   up  2.3      far  7.5   up  4.1
 *         72     far  8.4   up  3.2      far  9.4   up  5.5
 *         96     far 10.9   up  4.3      far 11.7   up  7
 *        120     far 12.5   up  5.2      far 13.7   up  8.5
 *        144     far 14.6   up  6.3      far 15.7   up 10
 *
 * Hanging still her feet are cable + 42 px under the ring. A second ring is caught from anywhere
 * within 142 px, so two of them 20 squares apart make a good leap. An umbrella adds 2.3 squares
 * for every square she still has to fall when it opens.
 * @param {any} [options]
 */
export function ring({ stand = 0, side = 1, ...more } = {}) {
  const { on } = more
  return {
    kind: rings,
    w: 14,
    h: stand || 14,
    reach: 150,
    hang: !stand && !on,
    ...(on && { free: true }),
    stand,
    side,
    mouth: stand ? [side * 24, 20 - stand] : [0, on ? 7 : 13],
    ...more,
  }
}

// ---- lamps along the way ----

const cage = still(13, 20, (b) => {
  b.d(ink, 3, 0, 7, 5)
  b.d(brass[1], 4, 0, 5, 4)
  b.d(peach, 4, 0, 5, 1)
  b.d(ink, 1, 4, 11, 13)
  b.d('#30365a', 2, 5, 9, 11)
  b.d(violet, 3, 6, 2, 7)
  b.d(ink, 2, 16, 9, 2)
  b.d(brass[2], 3, 17, 7, 1)
})

const lamps = {
  layer: -2,
  start(it, w) {
    it.lit = w.meets(it) ? it.count : 0
  },
  step(it, w, dt) {
    const goal = w.meets(it) ? it.count : 0
    const last = Math.floor(it.lit)
    // They come on one after the other, away from where the current enters.
    it.lit += Math.sign(goal - it.lit) * Math.min(Math.abs(goal - it.lit), dt * 6)
    if (Math.floor(it.lit) > last) w.noise('lamp', lampX(it, last), it.y - it.up)
  },
  light: (it) =>
    it.lit < 1
      ? null
      : Array.from({ length: Math.floor(it.lit) }, (_, n) => ({
          x: lampX(it, n),
          y: lampY(it),
          radius: 60,
        })),
  paint(it, b) {
    const { count, gap } = it
    const x = R(it.x)
    const y = lampY(it)
    const l = R(x - ((count - 1) * gap) / 2) - 8
    const wide = (count - 1) * gap + 16
    if (it.hang) b.d(ink, l, R(it.y) - 1, wide, 3)
    else {
      // The tube comes up out of the floor on the side where the current enters.
      const foot = it.from === 'right' ? l + wide - 3 : l
      b.d(ink, foot - 1, y - 13, 4, it.y - y + 13)
      b.d(brass[2], foot, y - 12, 2, it.y - y + 12)
      b.d(ink, l - 1, y - 14, wide + 2, 4)
      b.d(brass[2], l, y - 13, wide, 2)
      b.d(brass[0], l, y - 13, wide, 1)
    }
    for (let n = 0; n < count; n++) {
      const lx = lampX(it, n)
      if (it.hang) {
        b.d(ink, lx - 1, it.y, 3, y - it.y - 9)
        b.d(brass[2], lx, it.y, 1, y - it.y - 9)
      }
      cage(b.ctx, lx + 0.5, y + 10)
      if (it.lit >= n + 1) {
        b.d('#ed965b', lx - 4, y - 5, 9, 11)
        b.d('#ffba55', lx - 3, y - 4, 7, 9)
        b.d(cream, lx - 2, y - 2, 4, 5)
        emit(b.ctx, lx, y, 44, undefined, 0.9)
      }
      b.d(ink, lx, y - 5, 1, 11)
      b.d(ink, lx - 4, y, 9, 1)
    }
  },
}
const lampX = (it, n) =>
  R(it.x + ((it.from === 'right' ? it.count - 1 - n : n) - (it.count - 1) / 2) * it.gap)
const lampY = (it) => R(it.y + (it.hang ? it.drop : -it.up))

/**
 * A row of caged lamps that come on one after the other while `when` holds.
 * `count` lamps, `gap` px apart, `up` px above the floor on a brass tube; with `hang` they are
 * strung from the roof, `drop` px down. `from: 'right'` lights them the other way round.
 * @param {any} [options]
 */
export const fed = ({ when, count = 3, gap = 32, up = 52, drop = 26, from = 'left', ...more } = {}) => ({
  kind: lamps,
  when,
  count,
  gap,
  up,
  drop,
  from,
  w: count * gap,
  h: up,
  ...more,
})

// ---- the telephone exchange ----

const signs = {
  fish: ['.......', '..kkk.k', '.kkkkkk', 'kk.kkkk', '.kkkkkk', '..kkk.k', '.......'],
  moon: ['..kkk..', '.kkk...', 'kkk....', 'kkk....', 'kkk...k', '.kkkkk.', '..kkk..'],
  sun: ['k..k..k', '.k...k.', '..kkk..', 'k.kkk.k', '..kkk..', '.k...k.', 'k..k..k'],
  star: ['...k...', '...k...', 'kkkkkkk', '.kkkkk.', '..kkk..', '.kk.kk.', '.k...k.'],
  bell: ['...k...', '..kkk..', '.kkkkk.', '.kkkkk.', '.kkkkk.', 'kkkkkkk', '...k...'],
  house: ['...k...', '..kkk..', '.kkkkk.', 'kkkkkkk', '.kk.kk.', '.kk.kk.', '.kk.kk.'],
  tree: ['...k...', '..kkk..', '.kkkkk.', '..kkk..', '.kkkkk.', 'kkkkkkk', '...k...'],
  key: ['.......', '.kk....', 'k..k...', 'k..kkkk', 'k..k.kk', '.kk..k.', '.......'],
  wave: ['.......', '.kk....', 'k..k..k', '....kk.', '.kk....', 'k..k..k', '....kk.'],
  mouse: ['.......', '.kk.kk.', '.kkkkk.', '.k.k.k.', '.kkkkk.', '..kkk..', 'kk...kk'],
  boat: ['...k...', '...kk..', '...kkk.', '...k...', 'kkkkkkk', '.kkkkk.', '.......'],
  eye: ['.......', '..kkk..', '.k...k.', 'k..k..k', '.k...k.', '..kkk..', '.......'],
}

const cabinet = (count) => {
  const wide = count * 26 + 14
  return still(wide + 6, 82, (b, W) => {
    const l = 3
    for (const x of [l + 3, l + wide - 9]) {
      b.d(ink, x - 1, 66, 8, 16)
      b.d('#6d3945', x, 66, 6, 15)
      b.d('#9f514b', x, 66, 2, 15)
    }
    b.d(ink, l, 7, wide, 62)
    b.d('#6d3945', l + 1, 8, wide - 2, 60)
    b.d('#9f514b', l + 1, 8, 2, 60)
    b.d('#4b2a3d', l + wide - 4, 9, 3, 59)
    // The panel, with a moulding round it and a shelf for elbows.
    b.d(ink, l + 6, 14, wide - 12, 45)
    b.d('#2a1c33', l + 7, 15, wide - 14, 43)
    for (let x = l + 13; x < l + wide - 10; x += 13) b.d('#372946', x, 15, 1, 43)
    b.d(ink, 0, 58, W, 9)
    b.d('#9f514b', 1, 59, W - 2, 6)
    b.d('#c57351', 1, 59, W - 2, 2)
    b.d(peach, 1, 59, W - 2, 1)
    b.d(ink, 0, 3, W, 7)
    b.d('#9f514b', 1, 4, W - 2, 4)
    b.d(peach, 1, 4, W - 2, 1)
    b.d(ink, W / 2 - 9, 0, 18, 4)
    b.d('#c57351', W / 2 - 8, 1, 16, 3)
    b.d(peach, W / 2 - 8, 1, 16, 1)
    for (const x of [l + 4, l + wide - 6]) b.d(cream, x, 61, 1, 1)
  })
}

const boards = {
  layer: -2,
  start(it) {
    it.art ??= cabinet(it.count)
  },
  paint: (it, b) => it.art(b.ctx, it.x, it.y),
}

const line = {
  w: 16,
  h: 60,
  mouth: [0, 0],
  paint(it, b, w) {
    const x = R(it.x)
    const y = R(it.y)
    // A card says where the line goes, a drop above it whether anyone is there.
    b.d(ink, x - 6, y - 21, 13, 12)
    b.d('#fff3bb', x - 5, y - 20, 11, 10)
    b.d('#ffcc87', x - 5, y - 11, 11, 1)
    const sign = signs[it.label]
    if (sign) stamp(b, sign, { k: '#3a2540' }, x - 3, y - 19)
    b.d(ink, x - 4, y + 9, 9, 5)
    b.d(it.warm > 0.5 ? '#ffba55' : '#4b2a3d', x - 3, y + 10, 7, 3)
    if (it.warm > 0.5) b.d(cream, x - 1, y + 10, 3, 2)
    socketAt(b, it, w)
  },
}

/**
 * An old telephone exchange: a cabinet with one socket a line, each under a card with a picture.
 *
 * `lines` is a list of sockets from left to right: `{ label, gives, takes, sets, to, id, … }`.
 * Labels: fish, moon, sun, star, bell, house, tree, key, wave, mouse, boat, eye.
 * Lines lie 26 px apart, so she joins two of them standing in front, or one of them to any
 * socket within 144 px. Give every exchange its own `id`.
 * @param {{ id?: string, lines: any[] }} options
 */
export function exchange({ id = 'exchange', lines }) {
  const count = lines.length
  return [
    { kind: boards, id, count, w: count * 26 + 14, h: 78 },
    ...lines.map((one, n) => ({
      ...socket({ on: id, dx: (n - (count - 1) / 2) * 26, dy: -41, ...one }),
      look: line,
      mouth: line.mouth,
      w: 6,
      h: 1,
      reach: 24,
    })),
  ]
}
