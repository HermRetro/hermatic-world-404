import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { box, brass, cream, ink, knob, letterTones, out, part, R, red, slate, wobble } from './paints.js'

// On the lines of text that are the cliff: what somebody needs who wants to write a page. One thing on every line.

// The quill writes one loop into the air, which stays for a moment.
const quill = toy({
  id: 'quill',
  w: 16,
  h: 24,
  word: prompts.touch,
  lasts: 2.6,
  does: (it, w) => void w.noise('pencil', it.x, it.y - 20),
  paint(b, x, y, u) {
    const line = part(u, 0.12, 0.62)
    const point = (n) => [
      x - 16 + n * 38 + R(7 * Math.sin(n * 13)),
      y - 32 + R(8 * Math.cos(n * 13)) + (u > 0.75 ? R((u - 0.75) * 30) : 0),
    ]
    if (line)
      for (let n = 0; n < line; n += 0.012) {
        const [u1, v1] = point(n)
        if (u < 0.75 || R(n * 80) % 3 === 0) b.d('#7ea6e6', u1, v1, 2, 1)
      }
    box(b, x - 7, y - 10, 14, 10, slate)
    b.d('#4f7fd0', x - 5, y - 8, 10, 3)
    b.d(ink, x - 4, y - 13, 8, 4)
    b.d('#4f7fd0', x - 3, y - 12, 6, 1)
    const [tx, ty] = line && line < 1 ? point(line) : [x + 1, y - 11]
    b.line(ink, tx, ty, tx + 9, ty - 17, 3)
    b.line('#e4f0f5', tx, ty - 1, tx + 9, ty - 18, 1)
    for (let n = 5; n < 17; n += 2) b.d('#a9bfd6', tx + (n >> 1) + 1, ty - n, 4, 1)
  },
})

// It rings at once, whatever the hour is, and takes a walk while it does.
const alarm = toy({
  id: 'alarm',
  w: 16,
  h: 20,
  word: prompts.wind,
  lasts: 2.2,
  does: (it, w) => void w.call('bell', it.x, it.y - 10, it, 200, { sound: 'handbell' }),
  paint(b, x, y, u, it, t) {
    const rings = u && u < 0.8
    const shake = rings ? R(1.4 * Math.sin(t * 34)) : 0
    const [u0, v0] = [
      x + shake + R(5 * wobble(u, 1)),
      y - (rings ? R(Math.abs(2 * Math.sin(t * 17))) : 0),
    ]
    b.d(ink, u0 - 6, v0 - 2, 3, 2)
    b.d(ink, u0 + 4, v0 - 2, 3, 2)
    for (const side of [-5, 5]) knob(b, u0 + side, v0 - 17, 3, brass)
    b.d(ink, u0, v0 - 19 - (shake ? 1 : 0), 1, 4)
    knob(b, u0, v0 - 9, 7, red)
    b.disk('#fff3d6', u0, v0 - 9, 5)
    b.line(ink, u0, v0 - 9, u0, v0 - 12, 1)
    // The hand runs once round while it rings.
    const a = u * 2 * Math.PI + 0.9
    b.line('#9f514b', u0, v0 - 9, u0 + R(3 * Math.sin(a)), v0 - 9 - R(3 * Math.cos(a)), 1)
  },
})

// Each key prints one letter. After five of them the bell rings and the carriage runs back.
const typewriter = toy({
  id: 'typewriter',
  w: 26,
  h: 22,
  word: prompts.press,
  lasts: 0.7,
  busy: 0.4,
  does: (it, w) => {
    const full = it.times % 6 === 0
    w.noise(full ? 'clack' : 'typewriter', it.x, it.y - 12)
    if (full) w.play(it, 3, { name: 'clank', sound: 'brass', up: 24 })
  },
  paint(b, x, y, u, it) {
    const typed = it.times % 6
    const back = typed || !it.times ? 0 : R(10 * (1 - part(u || 1, 0, 0.7)))
    const far = 6 - typed * 2 - back
    // Paper, and on it as many marks as there were keys.
    box(b, x - 8 + far, y - 30, 16, 16, cream)
    for (let n = 0; n < typed; n++) b.d('#3a3656', x - 6 + far + n * 3, y - 20, 2, 3)
    box(b, x - 13 + far, y - 16, 26, 4, slate)
    knob(b, x - 13 + far, y - 14, 2, brass)
    box(b, x - 12, y - 12, 24, 12, red)
    const press = u && u < 0.4 ? it.times % 5 : -1
    for (let n = 0; n < 5; n++) b.d(cream[1], x - 9 + n * 4, y - 8 + (n === press ? 2 : 0), 3, 2)
    for (let n = 0; n < 4; n++) b.d(cream[2], x - 7 + n * 4, y - 4, 3, 2)
    if (u && u < 0.35) b.line(ink, x, y - 12, x, y - 19, 1)
  },
})

// Somebody is still on the line. What they say is long, friendly and cannot be made out.
const receiver = toy({
  id: 'receiver',
  w: 18,
  h: 20,
  word: prompts.listen,
  lasts: 3.4,
  busy: 0.9,
  does: (it, w) => {
    it.speaks = 0
    w.noise('phone', it.x, it.y - 14)
  },
  lives(it, w) {
    const age = w.time - it.at
    if (age > 3 || age < 0.5 || it.speaks > age / 0.32) return
    it.speaks++
    w.noise('voice', it.x, it.y - 24, { note: (it.speaks * 3) % 5, volume: 0.5 })
  },
  paint(b, x, y, u, it, t) {
    const up = R(9 * (part(u, 0, 0.12) - part(u, 0.88, 1)))
    box(b, x - 9, y - 9, 18, 9, slate)
    knob(b, x, y - 5, 3, cream)
    b.d(ink, x, y - 6, 1, 2)
    b.d(ink, x - 5, y - 12, 2, 3)
    b.d(ink, x + 4, y - 12, 2, 3)
    if (up) b.line('#694459', x - 7, y - 4, x - 9, y - 14 - up, 1)
    const v = y - 16 - up
    b.d(ink, x - 10, v, 21, 5)
    b.d('#9f514b', x - 9, v + 1, 19, 2)
    for (const side of [-10, 6]) box(b, x + side, v + 1, 5, 6, red)
    if (u < 0.14 || u > 0.86) return
    // Small lines go out of one end, longer and shorter.
    for (let n = 0; n < 3; n++) {
      const long = 3 + R(2.5 * Math.sin(t * 5 + n * 2))
      b.d('#fff3bb', x + 13 + n * 4, v + 3 - (long >> 1), 1, long)
    }
  },
})

// A punch for the holes in the margin. What it has punched out it lets go of all at once.
const punch = toy({
  id: 'punch',
  w: 20,
  h: 14,
  word: prompts.press,
  lasts: 0.8,
  does: (it, w) => {
    w.noise('punch', it.x, it.y - 8)
    w.puff({
      x: it.x,
      y: it.y - 8,
      wide: 8,
      count: 16,
      vy: -60,
      spread: 46,
      gravity: 130,
      life: 1.4,
      size: 2,
      colors: letterTones,
    })
  },
  paint(b, x, y, u) {
    const down = R(4 * out(part(u, 0, 0.5)))
    box(b, x - 10, y - 4, 20, 4, slate)
    box(b, x - 8, y - 8, 4, 5, brass)
    box(b, x + 3, y - 8, 4, 5, brass)
    b.line(ink, x - 9, y - 9 + down, x + 9, y - 13 + down, 4)
    b.line(red[1], x - 8, y - 9 + down, x + 8, y - 12 + down, 2)
  },
})

export const cliff = [
  at(42, 35, quill),
  at(56, 41, alarm),
  at(60, 44, typewriter),
  at(64, 47, receiver),
  at(68, 50, punch),
]
