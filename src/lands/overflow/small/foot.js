import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { box, brass, ink, knob, out, part, R, red, slate, teal, wood } from './paints.js'

// Round the great counter: what a booking office needs, and nobody to need it. Below, in the brick cellar, what
// it is swept with. Beside the sea a plug.

// Press it and somebody will come. A door goes, there are steps, and the hatch in the desk stays shut.
const service = toy({
  id: 'service-bell',
  w: 26,
  h: 30,
  word: prompts.ring,
  lasts: 3.6,
  busy: 0.9,
  does: (it, w) => {
    it.heard = w.call('bell', it.x, it.y - 24, it, 200, { sound: 'handbell' })
    it.comes = 0
  },
  lives(it, w) {
    const at = [1, 1.5, 1.85, 2.2, 2.55]
    if (it.comes === undefined || it.comes >= at.length || w.time - it.at < at[it.comes]) return
    w.noise(it.comes ? 'footfall' : 'door', it.x + 60 - it.comes * 12, it.y - 10, { volume: 0.6 })
    it.comes++
  },
  paint(b, x, y, u) {
    box(b, x - 13, y - 21, 26, 21, wood)
    b.d('#5d4c6c', x - 10, y - 17, 20, 13)
    box(b, x - 15, y - 24, 30, 4, wood)
    // A light goes along under the hatch, waits and goes away again.
    if (u > 0.3 && u < 0.92) {
      const near = R(16 * part(u, 0.3, 0.6))
      b.d('#ffcc87', x + 9 - near, y - 5, Math.min(18, near + 2), 1)
      if (u > 0.62) b.d(ink, x - 2, y - 5, 3, 1)
    }
    const press = u && u < 0.08 ? 1 : 0
    b.d(ink, x - 6, y - 26, 12, 2)
    knob(b, x, y - 28, 5, brass)
    b.d(wood[0], x - 7, y - 25, 14, 1)
    b.d(ink, x - 1, y - 36 + press, 2, 3)
    b.d(brass[1], x - 1, y - 36 + press, 2, 1)
  },
})

// Somebody was painting up here and has gone for more. The brush does one stroke by itself, looks at it, and
// the wall takes it back.
const whitewash = toy({
  id: 'whitewash',
  w: 44,
  h: 40,
  lasts: 3.4,
  busy: 0.9,
  does: (it, w) => w.noise('scrape', it.x + 8, it.y - 24, { volume: 0.5 }),
  paint(b, x, y, u) {
    const stroke = part(u, 0.08, 0.36)
    const dry = part(u, 0.62, 0.95)
    for (let n = 0; n < R(26 * stroke); n++) {
      // It goes away where it is thinnest first, and it was never quite even.
      if ((n * 7) % 13 < 13 * dry) continue
      b.d('#d9d3e6', x + 10 + n, y - 28 - (n % 5 === 0 ? 1 : 0), 1, 7 + (n % 3))
      if (n % 9 === 4) b.d('#d9d3e6', x + 10 + n, y - 20, 1, R(6 * part(u, 0.36, 0.62)))
    }
    box(b, x - 9, y - 13, 18, 13, slate)
    b.d('#e4f0f5', x - 8, y - 13, 16, 2)
    b.d('#e4f0f5', x - 6, y - 11, 2, 5)
    // The brush leans in the pot, and is at the wall while it paints.
    const away = Math.min(part(u, 0, 0.08), 1 - part(u, 0.4, 0.5))
    const [p, q] = [x + R((12 + 26 * stroke) * away), y - 14 - R(10 * away)]
    b.line(ink, p - 1, q - 1, p + 5, q - 17, 4)
    b.line('#c9a08a', p, q, p + 6, q - 16, 2)
    b.d(ink, p - 4, q - 3, 9, 6)
    b.d('#e4f0f5', p - 3, q - 2, 7, 4)
  },
})

// A gate that turns for whoever has a ticket, and for everybody else too.
const turnstile = toy({
  id: 'turnstile',
  w: 16,
  h: 24,
  word: prompts.turn,
  lasts: 1.6,
  busy: 0.4,
  does: (it, w, h) => {
    it.way = Math.sign(it.x - h.x) || 1
    it.next = 0
  },
  lives(it, w) {
    if (!(it.next < 3) || w.time - it.at < [0, 0.2, 0.49][it.next]) return
    const n = it.next++
    w.play(it, n, { name: 'clank', sound: 'brass', up: 20, over: n * 6 })
  },
  paint(b, x, y, u, it) {
    box(b, x - 5, y - 26, 11, 26, ['#605878', '#a9a2c0', '#3a3656'])
    b.d('#ffcc87', x - 2, y - 22, 5, 2)
    const turn = (1 - (1 - u) ** 3) * (u ? 1 : 0) * 2 * Math.PI * (it.way ?? 1)
    for (const n of [0, 1, 2]) {
      const a = turn + (n * 2 * Math.PI) / 3 + 0.5
      const [p, q] = [x + 15 * Math.cos(a), y - 14 + 4 * Math.sin(a)]
      b.line(ink, x, y - 15, p, q, 4)
      b.line(Math.sin(a) > 0 ? '#e4f0f5' : '#7d7497', x, y - 14, p, q, 2)
    }
    b.disk(ink, x, y - 15, 3)
    b.disk('#ffcc87', x, y - 15, 1)
  },
})

// ---- the cellar

// A mop. It falls over and gets up again. It is not proud of it.
const mop = toy({
  id: 'mop',
  w: 14,
  h: 38,
  word: prompts.push,
  lasts: 2.8,
  does: (it, w, h) => {
    it.way = Math.sign(it.x - h.x) || 1
    it.fell = false
  },
  lives(it, w) {
    if (it.fell !== false || w.time - it.at < 0.42) return
    it.fell = true
    w.call('clank', it.x, it.y, it, 90)
  },
  paint(b, x, y, u, it) {
    const lies = part(u, 0, 0.15) ** 2 - part(u, 0.6, 0.95) ** 2
    const shiver = u > 0.42 && u < 0.58 ? R(Math.sin(u * 90)) : 0
    const a = (lies * (it.way ?? 1) * Math.PI) / 2.15
    const [dx, dy] = [Math.sin(a), Math.cos(a)]
    const point = (n, m = 0) => [x + n * dx + m * dy + shiver, y - 1 - n * dy + m * dx]
    const [p, q, r] = [point(6), point(38), point(9)]
    b.line(ink, p[0] - 1, p[1] - 1, q[0] - 1, q[1] - 1, 4)
    b.line('#c9a08a', p[0], p[1], q[0], q[1], 2)
    for (let m = -4; m <= 4; m++) {
      const [e, f] = [point(0, m * 1.2), point(9, m * 0.7)]
      b.line(m === -4 || m === 4 ? ink : m % 2 ? '#c9c8dc' : '#fff3d6', e[0], e[1], f[0], f[1], 1)
    }
    b.d(red[0], r[0] - 2, r[1] - 1, 4, 2)
  },
})

// The till of the great counter. In the drawer there has been nobody for a long while but a moth.
const till = toy({
  id: 'till',
  w: 26,
  h: 28,
  word: prompts.open,
  lasts: 3,
  does: (it, w) => {
    w.noise('coin', it.x, it.y - 20)
    w.noise('drum', it.x, it.y - 8)
  },
  paint(b, x, y, u, it, t) {
    const far = R(9 * (part(u, 0, 0.08) - part(u, 0.8, 0.9)))
    box(b, x - 13, y - 24, 26, 17, slate)
    for (let n = 0; n < 8; n++)
      b.d(
        n === it.times % 8 && u ? brass[1] : brass[0],
        x - 9 + (n % 4) * 5,
        y - 21 + (n >> 2) * 5,
        3,
        3,
      )
    box(b, x - 9, y - 32, 18, 9, slate)
    b.d('#fff3d6', x - 7, y - 30, 14, 5)
    for (const n of [0, 1, 2]) b.d(ink, x - 5 + n * 4, y - 29, 2, 3)
    box(b, x - 13 - far, y - 8, 26, 8, wood)
    b.d(brass[1], x - 2 - far, y - 5, 5, 2)
    if (!far || u < 0.1) return
    const [mx, my] = [x - 14 + 14 * Math.sin(u * 13), y - 14 - 30 * out(part(u, 0.1, 0.85))]
    const wing = Math.sin(t * 11) > 0 ? 3 : 1
    b.d(ink, mx, my, 2, 3)
    b.d('#c9b3b8', mx - 1 - wing, my, wing + 1, 3)
    b.d('#c9b3b8', mx + 2, my, wing + 1, 3)
  },
})

// ---- Nobody's Room

// There is no hat on this hook. Its shadow is on the wall.
const hat = toy({
  id: 'nobodys-hat',
  w: 14,
  h: 38,
  word: prompts.tap,
  lasts: 1.8,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 36),
  paint(b, x, y, u) {
    const up = R(7 * out(u))
    b.d(brass[2], x - 1, y - 45, 3, 3)
    b.d(brass[1], x, y - 44, 2, 1)
    b.d('#17132c', x - 3, y - 45 - up, 10, 6)
    b.d('#17132c', x - 7, y - 39 - up, 18, 2)
    b.d('#2a2146', x - 3, y - 41 - up, 10, 1)
  },
})

// ---- the sea

// A chain comes up out of the ground, and on it hangs what keeps everything from running out.
const plug = toy({
  id: 'plug',
  touchedBy: { bobbin: true },
  w: 14,
  h: 20,
  word: prompts.pull,
  lasts: 3,
  does: (it, w) => {
    it.spoke = false
    w.noise('chain', it.x, it.y - 8)
  },
  lives(it, w) {
    // The sea feels it: its surface sinks a little and comes back.
    const u = (w.time - it.at) / it.lasts
    const sea = it.land.things.find((one) => one.name === 'sea')
    sea.sinks = u < 1 ? 9 * out(part(u, 0.12, 0.95)) : 0
    if (it.spoke !== false || w.time - it.at < 0.8) return
    it.spoke = true
    w.noise('suck', it.x, it.y)
    w.noise('ink-bubble', it.x, it.y - 6, { note: -3 })
  },
  paint(b, x, y, u) {
    const up = R(7 * (part(u, 0, 0.2) - part(u, 0.55, 0.62)))
    b.disk(ink, x, y - 1, 9, 3)
    b.disk('#605878', x, y - 1, 8, 2)
    b.disk(ink, x, y - 2 - up, 6, 3)
    b.disk(red[0], x, y - 3 - up, 5, 2)
    if (up) b.d(teal[0], x - 5, y - 1, 11, 1)
    for (let n = 0; n < 5; n++) {
      const lean = Math.round(n * 1.4)
      b.d(n % 2 ? '#a9a2c0' : '#e4f0f5', x + lean, y - 6 - up - n * 2, 2, 2)
    }
    if (u < 0.28) return
    // One bubble, of what is under everything.
    const rise = part(u, 0.28, 0.95)
    const [bx, by] = [x - 10 + 4 * Math.sin(rise * 8), y - 6 - 52 * rise]
    if (rise >= 1) return
    b.disk('#5fb7c6', bx, by, 4)
    b.disk('#1b3a63', bx, by, 3)
    b.d('#e4f0f5', bx - 2, by - 2, 2, 1)
  },
})

// Her hand goes in, and the whole sea shivers about it.
const side = toy({
  id: 'sea-side',
  w: 12,
  h: 60,
  word: prompts.poke,
  lasts: 1.6,
  busy: 0.3,
  layer: 6,
  does: (it, w) => {
    w.noise('plip', it.x, it.y - 30)
    w.puff({
      x: it.x - 2,
      y: it.y - 22,
      count: 7,
      vx: -40,
      vy: -30,
      spread: 26,
      gravity: 320,
      colors: ['#a5f3ee', '#dff7f4'],
    })
  },
  paint(b, x, y, u, it) {
    if (!u) return
    // Waves run up and down its side from where she touched it.
    for (let v = 4; v < 150; v += 3) {
      const far = Math.abs(v - 24)
      const give =
        5 * Math.sin(far * 0.13 - u * 15) * (1 - u) * Math.max(0, 1 - Math.abs(far - u * 170) / 60)
      if (Math.abs(give) > 0.8) b.d('#dff7f4', x + 7 + R(give), y - v, 2, 3)
    }
  },
})

export const booking = [at(71, 66, service), at(37, 66, whitewash)]
export const cellar = [at(64, 75, mop), at(50, 75, till), at(67, 75, turnstile)]
export const nobodys = [at(28, 74, hat)]
export const seaside = [at(91, 73, side), at(114, 74, plug)]
