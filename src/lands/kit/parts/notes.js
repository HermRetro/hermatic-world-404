import { warm, cool } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, plum, violet, rose, red, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../paint/raster.js'
import { still } from '../paint/decor.js'
import { measure, seer, sizeOf, whole, wrap, write } from '../text/write.js'
import { sheets } from '../text/paper.js'
import { sketch } from '../text/sketch.js'
import { collect, has, register } from '../text/pages.js'

// Everything in the world that has words on it. What can be read from where she
// stands is written on the thing itself. What needs a closer look answers E.
const R = Math.round
const near = 46

// Wood, metal and stone to write on: body, lit part, shaded part, letters, the shade of the letters.
const stuffs = {
  wood: ['#9f514b', rose, '#6d3945', '#fff3d6', '#452b3e'],
  pale: ['#d48a59', '#e8a86e', '#9f514b', '#2a2140', '#e8a86e'],
  teal: ['#30546a', '#4a9392', '#223a55', '#fff3d6', '#1b2a45'],
  brass: ['#d48a3f', '#efa855', '#98544e', '#2a2140', '#ffcc87'],
  blue: ['#2c4a86', '#4a72ae', '#1d2f60', '#fff3d6', '#1d2f60'],
  white: ['#d8cfc6', cream, '#9a90a4', '#2a2140', '#fff3bb'],
  red: [red, '#d9655a', '#763853', '#fff3d6', '#5f2c40'],
  stone: ['#6a6787', '#8f8ba4', '#454163', ink, '#a29db5'],
}

const sizeOfText = (text, font, width) => {
  const lines = wrap(text, width, font)
  const { leading, height } = sizeOf(font)
  return {
    w: Math.max(...lines.map((line) => measure(line, font))),
    h: (lines.length - 1) * leading + height,
    lines,
  }
}

// Whoever does not see the picture is told what stands beside her, once each time she comes.
function mention(it, w, text) {
  const { hero } = w
  const beside =
    Math.abs(hero.x - it.x) < near + it.w / 2 && hero.y > it.y - it.h - 30 && hero.y < it.y + 70
  if (beside && !it.beside) w.beside = { text: whole(text), until: w.time + 6 }
  it.beside = beside
}

/** Letters on a thing in the world. Broken ones are whole where the handheld looks. */
const inscribe = (b, w, text, x, y, options) =>
  write(b, text, x, y, { align: 'center', ...options, clear: seer(w, x, y) })

// ---------------------------------------------------------------- signs

// One plank for every line, none of them cut to quite the same length.
function planks(b, { x, y, wide, count, tall, stuff, points, salt }) {
  const [body, lit, shade] = stuffs[stuff]
  for (let i = 0; i < count; i++) {
    const l = x - (wide >> 1) - R(speck(i, salt) * 2)
    const w = wide + R(speck(i, salt, 2) * 4)
    const v = y + i * tall
    const tip = i === count - 1 || count < 3 ? points : 0
    b.d(ink, l - 1, v - 1, w + 2, tall + 2)
    b.d(body, l, v, w, tall)
    b.d(lit, l, v, w - 3, 2)
    b.d(i ? lit : peach, l, v, w)
    b.d(shade, l, v + tall - 2, w, 2)
    if (tip) {
      const from = tip > 0 ? l + w : l - 1
      for (let j = 0; j < tall + 2; j++) {
        const long = R(Math.min(j, tall + 1 - j) * 0.95)
        const u = tip > 0 ? from : from - long + 1
        b.d(ink, u, v - 1 + j, long + 1)
        if (j && j <= tall && long)
          b.d(j < 2 ? peach : j > tall - 2 ? shade : body, tip > 0 ? u : u + 1, v - 1 + j, long)
      }
    }
    // Grain, a knot and the nails.
    b.d(shade, l + 4 + R(speck(i, salt, 3) * (w - 16)), v + 3, 7)
    b.d(shade, l + 2 + R(speck(i, salt, 4) * (w - 12)), v + tall - 4, 5)
    for (const u of [l + 2, l + w - 3]) b.d(ink, u, v + (tall >> 1))
  }
}

function panel(b, { x, y, wide, tall, stuff }) {
  const [body, lit, shade] = stuffs[stuff]
  const l = x - (wide >> 1)
  b.d(ink, l, y - 1, wide, tall + 2)
  b.d(ink, l - 1, y, wide + 2, tall)
  b.d(body, l, y, wide, tall)
  b.d(lit, l, y, wide, 1)
  b.d(lit, l, y, 1, tall)
  b.d(shade, l, y + tall - 1, wide)
  b.d(shade, l + wide - 1, y, 1, tall)
  b.d(peach, l + 1, y, (wide * 0.7) | 0)
  if (stuff === 'stone') return
  // A thin line around the words, as sign painters like it.
  for (const v of [y + 2, y + tall - 3]) b.d(lit, l + 4, v, wide - 8)
  for (const u of [l + 2, l + wide - 3]) {
    b.d(lit, u, y + 4, 1, tall - 8)
    for (const v of [y + 2, y + tall - 3]) b.d(ink, u, v)
  }
  // Something has been thrown at it.
  b.d(shade, l + wide - 9, y + 3, 3)
  b.d(ink, l + wide - 8, y + 4)
}

function stake(b, x, top, foot) {
  b.d(ink, x - 3, top, 6, foot - top)
  b.d('#694459', x - 2, top, 4, foot - top)
  b.d(rose, x - 2, top, 1, foot - top)
  b.d(ink, x - 2, top + 3, 3)
  // Two stones keep it upright.
  b.rock(x - 5, foot, 4, 4)
  b.rock(x + 5, foot, 3, 3)
}

// A milestone grew where it stands; moss climbs up one side.
function slab(b, x, foot, wide, tall) {
  const [body, lit, shade] = stuffs.stone
  const l = x - (wide >> 1)
  for (let j = 0; j < tall; j++) {
    const round = j < 5 ? [5, 3, 2, 1, 1][j] : 0
    const lean = j > tall - 4 ? 1 : 0
    b.d(ink, l + round - 1 - lean, foot - tall + j, wide - 2 * round + 2 + 2 * lean)
    if (!j) continue
    b.d(body, l + round - lean, foot - tall + j, wide - 2 * round + 2 * lean)
    b.d(lit, l + round - lean, foot - tall + j, 2)
    b.d(shade, l + wide - round - 3 + lean, foot - tall + j, 3)
  }
  b.d(lit, l + 5, foot - tall + 1, wide - 12)
  b.d(peach, l + 6, foot - tall + 1, wide - 18)
  for (let i = 0; i < 7; i++) {
    const v = foot - 2 - i * 2
    b.d(i % 2 ? '#4a9392' : '#30546a', l - 1, v - 1, 2 + R(speck(i, wide) * (9 - i)), 2)
  }
}

function hood(b, x, y, on) {
  b.d(ink, x - 1, y - 8, 3, 9)
  b.d(rose, x, y - 8, 1, 8)
  b.d(ink, x - 6, y - 10, 13, 4)
  b.d('#603449', x - 5, y - 9, 11, 2)
  b.d(peach, x - 5, y - 9, 8)
  b.d(on ? cream : violet, x - 3, y - 6, 7, 1)
  if (on) b.d('#efa855', x - 2, y - 5, 5, 1)
}

const mounts = new Set(['board', 'panel', 'stone', 'hung'])

/**
 * A sign with its words on it, to be read in passing.
 *
 * - `text`, with `\n` for a new line; `broken('…')` for letters that have slipped
 * - `look` how it stands: 'board' (planks on a post), 'panel' (screwed to the wall), 'stone' (a milestone)
 *   or 'hung' (on two chains from the roof above its letter; it swings when she bumps it)
 * - `points` 1 or -1 makes the lowest plank of a board an arrow
 * - `stuff` 'wood', 'pale', 'teal', 'brass', 'blue', 'white' or 'red'
 * - `font` 'plain', 'small' or 'bold'; `width` wraps the words
 * - `up` pixels between a panel and the floor, or the length of a post; `drop` the length of the chains
 * - `lit` a small lamp over it (true or a signal)
 * - `leaves` and `paper` when there is more to read with E, as for `note`
 * @param {{ text: string, look?: string, [more: string]: any }} options
 */
export function sign({
  text,
  look = 'board',
  points = 0,
  stuff = look === 'panel' ? 'teal' : 'wood',
  font = 'plain',
  width = 120,
  up = look === 'panel' ? 30 : 17,
  drop = 18,
  lit = false,
  leaves,
  paper = 'notice',
  ...more
}) {
  if (!mounts.has(look)) throw Error('A sign cannot stand like ' + look)
  const size = sizeOfText(text, font, width)
  const { leading, height } = sizeOf(font)
  const planked = look === 'board' || look === 'hung'
  const row = Math.max(leading, height + 5)
  const wide = size.w + (planked ? 13 : 17)
  const tall = planked ? size.lines.length * row : size.h + (look === 'stone' ? 18 : 12)
  const stands = look === 'hung' ? tall : look === 'stone' ? tall : tall + up
  const room = wide + 40
  const color = look === 'stone' ? stuffs.stone[3] : stuffs[stuff][3]
  const shade = look === 'stone' ? stuffs.stone[4] : stuffs[stuff][4]
  const face = still(room, stands + 6, (b, w, h) => {
    const x = w >> 1
    if (look === 'stone') return slab(b, x, h, wide, tall)
    if (look === 'board') stake(b, x - (points ? points * 4 : 0), h - stands - 2, h)
    if (planked)
      planks(b, {
        x,
        y: h - stands,
        wide,
        tall: row,
        count: size.lines.length,
        stuff,
        points,
        salt: text.length,
      })
    else panel(b, { x, y: h - stands, wide, tall, stuff })
  })
  const drawWords = (b, w, x, top) => {
    if (!planked) {
      const pad = look === 'stone' ? 9 : 6
      return inscribe(b, w, text, x + 1, top + pad, { font, width, color, shade })
    }
    for (const [i, line] of size.lines.entries())
      inscribe(b, w, line, x + 1, top + i * row + ((row - height) >> 1), { font, color, shade })
  }
  const lamp = lit && look !== 'stone'
  const shines = (it, w) => lamp && (lit === true || w.on(it.land, lit))
  const page = leaves && register({ id: more.id, title: text, look: paper, leaves: [leaves].flat() })
  return {
    ...more,
    w: wide,
    h: look === 'hung' ? 0 : stands,
    hang: look === 'hung',
    kind: {
      layer: -1,
      reach: 10,
      start(it) {
        it.sway = it.speed = 0
        it.beside = false
      },
      step(it, w, dt) {
        mention(it, w, text)
        if (look === 'hung') swing(it, w, { drop, tall, wide }, dt)
      },
      hear(it, w, { name, x, y }) {
        if (look !== 'hung' || Math.hypot(it.x - x, it.y + drop - y) > 90) return
        if (/thud|crack|roar|bell/.test(name)) it.speed += x < it.x ? 34 : -34
      },
      ...(page && {
        prompt: () => 'Read',
        use(it, w) {
          collect(w, page)
          w.read(page)
          return 'read'
        },
      }),
      light: (it, w) => (shines(it, w) ? { x: it.x, y: topOf(it) - 6, radius: 54, hot: false } : null),
      paint(it, b, w) {
        const x = R(it.x + it.sway)
        const top = topOf(it)
        if (look === 'hung')
          for (const side of [-1, 1]) {
            const u = side * ((wide >> 1) - 6)
            b.d(ink, it.x + u - 2, it.y - 2, 5, 4)
            b.line(ink, it.x + u - 1, it.y + 1, x + u - 1, top, 3)
            for (let v = 1; v < drop; v += 3)
              b.d(v % 2 ? '#d48a59' : rose, it.x + u + (it.sway * v) / drop, it.y + v, 1, 2)
          }
        face(b.ctx, x, top + stands)
        drawWords(b, w, x, top)
        if (!lamp) return
        const on = shines(it, w)
        hood(b, x, top, on)
        if (on) emit(b.ctx, x, top - 4, 54, warm, 1.1)
      },
    },
  }

  function topOf(it) {
    return look === 'hung' ? it.y + drop : it.y - stands
  }
}

// A sign on chains is a slow pendulum too. Bumped, it creaks.
function swing(it, w, { drop, tall, wide }, dt) {
  const { hero } = w
  const top = it.y + drop
  const touches =
    Math.abs(it.x + it.sway - hero.x) < wide / 2 + 6 && hero.y > top && hero.y - 35 < top + tall
  if (touches && !it.bumped) {
    it.speed += hero.vx * 0.28 + (hero.vy < 0 ? hero.dir * 26 : 0)
    if (Math.abs(it.speed) > 12) w.call('creak', it.x, top, it, 130)
  }
  it.bumped = touches
  if (w.reduced) return (it.sway = 0)
  it.speed += (-it.sway * 26 - it.speed * 1.1) * dt
  it.sway = Math.max(-9, Math.min(9, it.sway + it.speed * dt))
}

// ---------------------------------------------------------------- labels

const tags = {
  // A luggage tag on a string, from whatever it belongs to.
  tag(b, x, y, w, h) {
    b.line(ink, x - 1, y - 8, x - 1, y, 3)
    b.line('#c5b6b1', x, y - 8, x, y)
    b.d(ink, x - 2, y - 10, 4, 3)
    b.d(peach, x - 1, y - 9, 2)
    const l = x - (w >> 1)
    b.d(ink, l - 1, y + 2, w + 2, h - 2)
    b.d(ink, l + 1, y - 1, w - 2, h + 2)
    b.d('#e0bf90', l, y + 2, w, h - 3)
    b.d('#e0bf90', l + 2, y, w - 4, h)
    b.d('#f6dfb1', l + 2, y, w - 4)
    b.d('#ab7c5f', l + 1, y + h - 1, w - 2)
    b.d(ink, x - 1, y + 1, 3, 2)
  },
  card(b, x, y, w, h) {
    const l = x - (w >> 1)
    b.d(ink, l - 1, y - 1, w + 2, h + 2)
    b.d('#f3e0bb', l, y, w, h)
    b.d(cream, l, y, w)
    b.d('#cfa982', l, y + h - 1, w)
    b.d('#cfa982', l + w - 3, y + h - 3, 3, 3)
    b.d(ink, l + w - 1, y + h - 1)
    b.d(ink, x, y)
    b.d('#efa855', x, y - 1, 2, 2)
  },
  brass(b, x, y, w, h) {
    panel(b, { x, y, wide: w, tall: h, stuff: 'brass' })
  },
}
tags.stake = (b, x, y, w, h, foot) => {
  b.d(ink, x - 2, y + h - 1, 4, foot - y - h + 1)
  b.d(rose, x - 1, y + h - 1, 1, foot - y - h + 1)
  b.d('#694459', x, y + h - 1, 1, foot - y - h + 1)
  const l = x - (w >> 1)
  b.d(ink, l - 1, y - 1, w + 2, h + 2)
  b.d('#d48a59', l, y, w, h)
  b.d(peach, l, y, w)
  b.d('#9f514b', l, y + h - 1, w)
}

/**
 * A small label in small letters: 'stake' (on a stick in the ground), 'tag' (on a string), 'card' (on a nail)
 * or 'brass'. `up` is how high its lower edge is above the ground, `width` where the words wrap.
 * @param {{ text: string, look?: 'stake' | 'tag' | 'card' | 'brass', width?: number, up?: number, [more: string]: any }} options
 */
export function label({ text, look = 'stake', width = 70, up = look === 'stake' ? 10 : 26, ...more }) {
  const size = sizeOfText(text, 'small', width)
  const pad = look === 'brass' ? 6 : look === 'tag' ? 5 : 4
  const w = size.w + (look === 'brass' ? 14 : 9)
  const h = size.h + 2 * pad - (look === 'tag' ? 1 : 0)
  const face = still(w + 6, h + up + 10, (b, wide, tall) =>
    tags[look](b, wide >> 1, tall - up - h, w, h, tall),
  )
  return {
    ...more,
    w,
    h: h + up,
    kind: {
      layer: -1,
      start: (it) => (it.beside = false),
      step: (it, world) => mention(it, world, text),
      paint(it, b, world) {
        face(b.ctx, it.x, it.y)
        inscribe(b, world, text, it.x + 1, it.y - up - h + pad, {
          font: 'small',
          width,
          color: '#2a2140',
        })
      },
    },
  }
}

// ---------------------------------------------------------------- carvings

/**
 * Words cut into the wall or the rock behind the letter.
 *
 * - `font`, `width` as for `sign`; `up` how high the lowest line is above the ground
 * - `glows` a signal, or true: the grooves fill with cool light
 * @param {{ text: string, font?: string, width?: number, up?: number, glows?: string | boolean, [more: string]: any }} options
 */
export function carving({ text, font = 'plain', width = 130, up = 28, glows = false, ...more }) {
  const size = sizeOfText(text, font, width)
  const on = (it, w) => glows === true || (!!glows && w.on(it.land, glows))
  const bed = still(size.w + 18, size.h + 14, (b, w, h) => {
    // One block of the wall was dressed for it. The mason ran out of patience at the corners.
    b.d(ink, 1, 0, w - 2, h)
    b.d(ink, 0, 2, w, h - 5)
    b.d('#4d4870', 1, 1, w - 2, h - 3)
    b.d('#6a6489', 2, 1, w - 7)
    b.d('#6a6489', 1, 2, 1, h - 7)
    b.d('#37335a', 2, h - 3, w - 4)
    b.d('#37335a', w - 2, 4, 1, h - 7)
    b.d(ink, w - 6, 1, 5)
    b.d(ink, w - 3, 2, 2, 2)
    b.d(ink, 1, h - 5, 2, 3)
    for (let i = 0; i < 9; i++)
      b.d(i % 2 ? '#575179' : '#443f66', 5 + speck(i, 4) * (w - 20), 3 + speck(i, 5) * (h - 8), 5)
  })
  return {
    ...more,
    w: size.w + 14,
    h: size.h + up,
    kind: {
      layer: -2,
      start(it, w) {
        it.beside = false
        it.level = on(it, w) ? 1 : 0
      },
      step(it, w, dt) {
        mention(it, w, text)
        it.level += Math.max(-dt * 1.4, Math.min(dt * 1.4, Number(on(it, w)) - it.level))
      },
      light: (it) =>
        it.level > 0.3
          ? { x: it.x, y: it.y - up - size.h / 2, radius: 60 * it.level, hot: false }
          : null,
      paint(it, b, w) {
        const y = it.y - up - size.h
        bed(b.ctx, it.x, y + size.h + 7)
        inscribe(b, w, text, it.x, y + 1, { font, width, color: '#8a83aa' })
        inscribe(b, w, text, it.x, y, { font, width, color: ink })
        if (it.level < 0.05) return
        b.ctx.globalAlpha = it.level
        inscribe(b, w, text, it.x, y, { font, width, color: '#99e3ca' })
        b.ctx.globalAlpha = 1
        emit(b.ctx, it.x, y + size.h / 2, 60 * it.level, cool, 0.9 * it.level)
      },
    },
  }
}

// ---------------------------------------------------------------- notes

// How a paper is found. Each is drawn with the middle of its foot at 0, 0; `lift`
// is a corner that the draught turns up.
const found = {
  flat(b, [face, lit, shade], [, second], lift) {
    b.d(ink, -8, -4, 16, 4)
    b.d(ink, -6, -5, 13, 5)
    b.d(shade, -7, -2, 14)
    b.d(face, -7, -3, 14)
    b.d(face, -5, -4, 11)
    b.d(lit, -5, -4, 8)
    b.d(second, -3, -3, 5)
    if (!lift) return
    b.d(ink, 3, -8, 6, 5)
    b.d(lit, 4, -7, 3, 3)
    b.d(shade, 6, -6, 2, 2)
  },
  pinned(b, tones, inks, lift) {
    slip(b, tones, inks, -7, -44, 14, 17, lift)
    b.d('#e17c50', -1, -43, 3, 3)
    b.d(peach, -1, -43)
  },
  // Pushed into a gap between two stones, about where a hand reaches.
  crack(b, [face, lit, shade], [, second], lift) {
    b.d(ink, -10, -27, 7, 2)
    b.d(ink, -5, -26, 14, 3)
    b.d(ink, 6, -24, 6, 2)
    for (let i = 0; i < 9; i++) {
      const y = -34 + i
      b.d(ink, -5 + (i >> 2), y, 11)
      b.d(face, -4 + (i >> 2), y, 9)
      b.d(shade, 4 + (i >> 2), y)
    }
    b.d(ink, -5, -35, 11)
    b.d(lit, -4, -34, 8)
    b.d(second, -2, -31, 5)
    b.d(second, -1, -29, 4)
    if (lift) b.d(lit, 3, -36, 3, 3)
  },
  bottle(b, [face, lit]) {
    b.d(ink, -9, -8, 14, 8)
    b.d(ink, -10, -7, 16, 6)
    b.d(ink, 5, -6, 7, 5)
    b.d('#30546a', -9, -7, 14, 6)
    b.d('#4a9392', 5, -5, 4, 3)
    b.d(face, -6, -5, 9, 3)
    b.d(lit, -6, -5, 9)
    b.d('#99e3ca', -8, -7, 10)
    b.d('#d48a59', 9, -5, 2, 3)
  },
  // Somebody had time to fold.
  boat(b, [face, lit, shade], [, second]) {
    for (let i = 0; i < 5; i++) {
      b.d(ink, -11 + i, -5 + i, 22 - 2 * i)
      if (i < 4) b.d(i < 2 ? face : shade, -10 + i, -5 + i, 20 - 2 * i)
    }
    for (let i = 0; i < 9; i++) {
      const half = (i * 3) >> 2
      b.d(ink, -half - 1, -14 + i, 2 * half + 3)
      b.d(face, -half, -14 + i, half + 1)
      b.d(shade, 1, -14 + i, half)
    }
    b.d(lit, -10, -5, 5)
    b.d(lit, 6, -5, 4)
    b.d(second, -3, -7, 3)
  },
}

function slip(b, [face, lit, shade], [ink1, second], x, y, w, h, lift) {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(face, x, y, w, h)
  b.d(lit, x, y, w)
  b.d(shade, x, y + h - 1, w)
  b.d(second, x + 3, y + 5, w - 7)
  for (let v = 7; v < h - 2; v += 2) b.d(ink1, x + 2, y + v, w - 5 - ((v * 5) % 4))
  if (!lift) return
  b.d(ink, x + w - 5, y + h - 4, 7, 6)
  b.d(lit, x + w - 4, y + h - 4, 4, 3)
  b.d(shade, x + w - 2, y + h - 3, 3, 3)
}

const highs = { flat: 9, pinned: 46, crack: 38, bottle: 10, boat: 15 }

/**
 * Something small to read: a page, a letter, a torn note. She finds it, reads it with E and keeps it
 * for good in her book.
 *
 * - `id` its name for the save and the book. A page made with `journal` already has one
 * - `leaves` a text, a leaf or a list of them. A leaf is `{ title, text, by, art(pen, w, h), tall, shows }`:
 *   `art` draws with the pen of `text/sketch.js`, `tall` px high, and `shows` tells it to whoever cannot see it
 * - `look` the paper: letter, torn, postcard, map, tape, ledger, child, slate, night, cookery, notice, blue, old
 * - `lies` 'flat', 'pinned' to the wall, stuck in a 'crack' of it, in a 'bottle' or folded into a 'boat'
 * - `stays` she reads it where it is and leaves it there
 * - `sets` a signal once it has been read, for good
 * - `when` it is only there while that holds
 * @param {{ id: string, leaves?: any, look?: string, lies?: string, [more: string]: any }} options
 */
export function note({
  id,
  title,
  leaves,
  look = 'letter',
  lies = 'flat',
  stays = false,
  sets,
  of,
  ...more
}) {
  const draw = found[lies]
  if (!draw) throw Error(id + ' cannot lie like ' + lies)
  const page = register({ id, title, look, of, leaves: [leaves].flat() })
  const { tones, inks } = sheets[look]
  const faces = [false, true].map((lift) =>
    still(30, 50, (b, w, h) => {
      b.ctx.translate(w >> 1, h)
      draw(b, tones, inks, lift)
    }),
  )
  const there = (it, w) => w.meets(it) && (stays || !has(w, id))
  return {
    ...more,
    id,
    w: 16,
    h: highs[lies],
    kind: {
      layer: 0,
      reach: 13,
      prompt: (it, w) => (there(it, w) ? 'Read' : null),
      use(it, w) {
        if (!stays && !has(w, id))
          w.puff({ x: it.x, y: it.y - it.h + 6, count: 4, colors: [tones[1], '#c5b6b1'], speed: 20 })
        collect(w, page)
        if (sets) w.set(it.land, sets, true, true)
        w.read(page)
        return 'read'
      },
      paint(it, b, w, t) {
        if (!there(it, w)) return
        // Two short breaths of wind, then a long nothing.
        const u = (t + it.homeX * 0.13) % 4.6
        const lift = w.reduced || u < 0.35 || (u > 0.6 && u < 0.85)
        faces[Number(lift)](b.ctx, it.x, it.y)
      },
    },
  }
}

// ---------------------------------------------------------------- books

const covers = {
  red: [red, '#d9655a', '#763853'],
  teal: ['#30546a', '#4a9392', '#223a55'],
  violet: [violet, '#857d96', plum],
  brown: ['#98544e', '#c57351', '#603449'],
}

function openBook(b, x, y, [body, lit, shade]) {
  b.d(ink, x - 15, y - 8, 31, 9)
  b.d(shade, x - 14, y - 2, 29, 2)
  b.d(body, x - 14, y - 7, 1, 6)
  b.d(lit, x + 14, y - 7, 1, 6)
  for (const side of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const u = side > 0 ? x + 1 + i : x - 1 - i
      const v = y - 7 - (i > 1 && i < 8 ? 1 : 0)
      b.d(ink, u, v - 1)
      b.d(side > 0 ? cream : '#f3e0bb', u, v, 1, 5)
      b.d('#cfa982', u, y - 3)
    }
  for (const v of [-6, -4]) {
    b.d('#857d96', x - 11, y + v, 7)
    b.d('#857d96', x + 4, y + v, 7 + v)
  }
  b.d(shade, x, y - 7, 1, 5)
}

function shutBook(b, x, y, [body, lit, shade]) {
  b.d(ink, x - 10, y - 7, 20, 7)
  b.d(body, x - 9, y - 6, 18, 2)
  b.d(lit, x - 9, y - 6, 15)
  b.d(cream, x - 7, y - 4, 16, 2)
  b.d('#cfa982', x - 7, y - 3, 16)
  b.d(shade, x - 9, y - 4, 2, 3)
  b.d(shade, x - 9, y - 2, 18)
  b.d(peach, x + 3, y - 2, 2, 3)
}

function lectern(b, x, y) {
  b.d(ink, x - 9, y - 4, 18, 4)
  b.d('#6d3945', x - 8, y - 3, 16, 2)
  b.d(rose, x - 8, y - 3, 13)
  b.d(ink, x - 3, y - 20, 6, 17)
  b.d('#9f514b', x - 2, y - 20, 4, 17)
  b.d(rose, x - 2, y - 20, 1, 17)
  b.d(ink, x - 4, y - 12, 8, 3)
  b.d(peach, x - 3, y - 11, 5)
  b.d(ink, x - 15, y - 24, 30, 6)
  b.d('#9f514b', x - 14, y - 23, 28, 4)
  b.d(peach, x - 14, y - 23, 25)
  b.d('#6d3945', x - 14, y - 20, 28)
}

/**
 * A whole book that stays where it is. It falls open where she left off.
 *
 * - `id`, `title`, `leaves`, `look` as for `note`; `leaves` may be `(w) => […]` for a book that is still
 *   being written
 * - `on` 'lectern' (open on a stand) or 'shelf' (shut, lying on whatever is under it: move it with `dy`)
 * - `cover` 'red', 'teal', 'violet' or 'brown'
 * @param {{ id: string, leaves: any, title?: string, look?: string, on?: string, cover?: string, [more: string]: any }} options
 */
export function book({
  id,
  title,
  leaves,
  look = 'letter',
  on = 'lectern',
  cover = 'brown',
  sets,
  ...more
}) {
  const written = typeof leaves === 'function' ? leaves : () => leaves
  const page = register({ id, title, look, leaves })
  const face = still(36, 36, (b, w, h) => {
    if (on !== 'lectern') return shutBook(b, w >> 1, h, covers[cover])
    lectern(b, w >> 1, h)
    openBook(b, w >> 1, h - 23, covers[cover])
  })
  return {
    ...more,
    id,
    w: 22,
    h: on === 'lectern' ? 33 : 8,
    kind: {
      layer: 0,
      reach: 13,
      start(it) {
        it.open ??= null
      },
      prompt: (it, w) => (w.meets(it) ? 'Read' : null),
      use(it, w) {
        collect(w, page)
        if (sets) w.set(it.land, sets, true, true)
        const leaf = it.open && it.open.leaf < it.open.leaves.length - 1 ? it.open.leaf : 0
        w.read({ ...page, leaves: [written(w)].flat(), leaf })
        it.open = w.paper
        return 'read'
      },
      paint(it, b, w) {
        if (w.meets(it)) face(b.ctx, it.x, it.y)
      },
    },
  }
}

// ---------------------------------------------------------------- posters

const prints = {
  // The night train, on time.
  rail: {
    tones: ['#2c3f68', '#5a86b8', '#1b2a55', '#ffcc87'],
    art({ d, disk }, w, h) {
      disk('#fff3bb', w - 11, 11, 6)
      disk('#ffcc87', w - 10, 12, 4)
      for (let i = 0; i < 9; i++) d('#fff3d6', 3 + speck(i, 1) * (w - 8), 3 + speck(i, 2) * (h - 22))
      for (let x = 0; x < w; x++) d('#1b2142', x, h - 13 - 4 * Math.abs(Math.sin(x * 0.17)), 1, 17)
      for (const [i, u] of [2, 13, 24].entries()) {
        d(ink, u - 1, h - 15, 12, 9)
        d(i < 2 ? red : '#e17c50', u, h - 14, 10, 6)
        d(peach, u, h - 14, 10)
        for (const x of [2, 6]) d(cream, u + x, h - 12, 2, 2)
        d(ink, u + 1, h - 7, 3, 3)
        d(ink, u + 6, h - 7, 3, 3)
      }
      d('#e69468', 0, h - 4, w)
      for (let x = 2; x < w; x += 9) d(ink, x, h - 3, 2, 3)
    },
  },
  lost: {
    tones: ['#f3e0bb', '#fff6dc', '#cfa982', '#a45658'],
    art({ d }, w, h) {
      // One glove, left.
      const [x, y] = [(w >> 1) - 1, h - 2]
      for (const [u, tall] of [
        [-7, 19],
        [-3, 23],
        [1, 22],
        [5, 17],
      ]) {
        d(ink, x + u - 1, y - tall - 1, 5, tall)
        d('#4a9392', x + u, y - tall, 3, tall - 5)
        d('#99e3ca', x + u, y - tall, 1, tall - 6)
      }
      d(ink, x - 8, y - 14, 17, 14)
      d('#4a9392', x - 7, y - 13, 15, 10)
      d(ink, x + 8, y - 13, 6, 6)
      d('#4a9392', x + 8, y - 12, 5, 4)
      d('#fff3d6', x - 7, y - 4, 15, 3)
      for (let i = -6; i < 8; i += 2) d('#cfa982', x + i, y - 4, 1, 3)
      d('#a45658', x - 2, y - 10, 4, 3)
      d('#e8955f', x - 1, y - 9, 1, 1)
    },
  },
  show: {
    tones: ['#763853', '#d9655a', '#4b2440', '#ffcc87'],
    art({ d, disk }, w, h) {
      disk('#efa855', w >> 1, h - 10, 14, 13)
      disk('#ffcc87', w >> 1, h - 10, 11, 10)
      // A frog, about to be famous.
      const x = w >> 1
      d(ink, x - 8, h - 13, 17, 11)
      d(ink, x - 7, h - 17, 5, 6)
      d(ink, x + 3, h - 17, 5, 6)
      d('#4a9392', x - 7, h - 12, 15, 9)
      d('#99e3ca', x - 6, h - 16, 3, 5)
      d('#99e3ca', x + 4, h - 16, 3, 5)
      d(ink, x - 5, h - 15, 1, 2)
      d(ink, x + 5, h - 15, 1, 2)
      d('#99e3ca', x - 7, h - 12, 15)
      d(ink, x - 4, h - 9, 9)
      d(red, x - 3, h - 8, 7, 3)
      d(ink, 0, h - 2, w, 2)
      for (const side of [-1, 1])
        for (let i = 0; i < h - 2; i++) {
          const wide = 8 - R(5 * Math.sin((i / h) * Math.PI))
          d(i % 9 < 6 ? red : '#5f2c40', side < 0 ? 0 : w - wide, i, wide)
        }
      for (let i = 0; i < w; i++) d('#d9655a', i, 0, 1, 3 + R(Math.abs(Math.sin(i * 0.4)) * 2))
    },
  },
  tea: {
    tones: ['#d48a59', '#ffcc87', '#98544e', '#4b2a42'],
    art({ d, disk }, w, h) {
      const x = w >> 1
      disk('#e8a86e', x, h - 12, 16, 14)
      disk(ink, x, h - 10, 11, 9)
      disk('#30546a', x, h - 10, 10, 8)
      disk('#4a9392', x - 2, h - 12, 7, 5)
      d('#99e3ca', x - 7, h - 15, 4)
      d(ink, x + 9, h - 13, 6, 4)
      d(ink, x + 13, h - 17, 4, 6)
      d('#30546a', x + 10, h - 12, 5, 2)
      d('#30546a', x + 14, h - 16, 2, 5)
      d(ink, x - 15, h - 15, 6, 10)
      d('#e8a86e', x - 13, h - 13, 3, 6)
      d(ink, x - 5, h - 20, 11, 3)
      d('#efa855', x - 1, h - 22, 3, 3)
      for (let i = 0; i < 8; i++) d(cream, x + 16 + R(Math.sin(i * 0.9) * 2), h - 20 - i, 2)
    },
  },
  sea: {
    tones: ['#e17c50', '#ffcc87', '#a45658', '#fff3d6'],
    art({ d, disk }, w, h) {
      disk('#fff3bb', w - 13, h - 12, 9)
      d('#30546a', 0, h - 11, w, 11)
      for (let i = 0; i < 12; i++)
        d(i % 3 ? '#4a9392' : '#ffcc87', speck(i, 3) * (w - 9), h - 10 + ((i * 5) % 10), 7)
      d(ink, 6, h - 12, 20, 5)
      d(cream, 8, h - 11, 16)
      d('#98544e', 9, h - 10, 14, 2)
      d(ink, 15, h - 31, 2, 20)
      for (let i = 0; i < 16; i++) {
        d(cream, 14 - (i >> 1), h - 30 + i, (i >> 1) + 1)
        d('#c5b6b1', 17, h - 28 + i, i >> 2)
      }
    },
  },
}

/**
 * A printed poster on the wall: 'rail', 'lost', 'show', 'tea', 'sea', or your own `art(b, w, h)`.
 *
 * - `title` over the picture, `text` in small letters under it
 * - `tones` `[paper, light, shade, letters]` for a print of your own
 * - `worn` a corner has come loose and something is missing from the edge (true by itself)
 * - `leaves` if there is more to read with E, `paper` on which paper, as for `note`
 * - `up` how high its lower edge hangs above the ground
 * @param {Record<string, any>} [options]
 */
export function poster({
  look = 'rail',
  title = '',
  text = '',
  art,
  tones,
  width = 50,
  tall = 36,
  worn = true,
  leaves,
  paper = 'notice',
  up = 24,
  ...more
} = {}) {
  const print = prints[look]
  const [face, lit, shade, letters] = tones ?? print.tones
  const room = width - 8
  const head = title ? sizeOfText(title, 'plain', room).h + 6 : 2
  const foot = text ? sizeOfText(text, 'small', room).h + 6 : 3
  const height = head + tall + foot
  const draw = still(width + 6, height + 6, (b, w, h) => {
    b.ctx.translate(3, h - height - 3)
    b.d(ink, -1, -1, width + 2, height + 2)
    b.d(face, 0, 0, width, height)
    b.d(lit, 0, 0, width)
    b.d(shade, 0, height - 1, width)
    b.d(shade, width - 1, 0, 1, height)
    if (title) write(b, title, width >> 1, 4, { color: letters, align: 'center', width: room })
    b.ctx.save()
    b.ctx.translate(3, head)
    b.ctx.beginPath()
    b.ctx.rect(0, 0, width - 6, tall)
    b.ctx.clip()
    ;(art ?? print.art)(b, width - 6, tall)
    b.ctx.restore()
    if (text)
      write(b, text, width >> 1, head + tall + 3, {
        color: letters,
        align: 'center',
        width: room,
        font: 'small',
      })
    for (const x of [1, width - 3]) b.d('#c5b6b1', x, 1, 2, 2)
    if (!worn) return
    // The lower corner has given up, and a mouse has had an opinion.
    for (let i = 0; i < 6; i++) {
      b.ctx.clearRect(width - 5 + i, height - i - 1, 7 - i, 2)
      b.d(i % 2 ? lit : '#c5b6b1', width - 6 + i, height - i - 2, 2)
      b.d(ink, width - 6 + i, height - i - 1, 2)
    }
    b.ctx.clearRect(-1, height * 0.6, 3, 4)
    b.d(ink, 2, height * 0.6, 1, 4)
  })
  const page =
    leaves && register({ id: more.id, title: title || text, look: paper, leaves: [leaves].flat() })
  return {
    ...more,
    w: width,
    h: height + up,
    kind: {
      layer: -2,
      reach: 4,
      start: (it) => (it.beside = false),
      step: (it, w) => mention(it, w, [title, text].filter(Boolean).join('. ')),
      prompt: () => (page ? 'Read' : null),
      use(it, w) {
        collect(w, page)
        w.read(page)
        return 'read'
      },
      paint: (it, b) => draw(b.ctx, it.x, it.y - up + 3),
    },
  }
}

// ---------------------------------------------------------------- blackboards

/**
 * A blackboard in chalk, on its easel or, with `stand: false`, on the wall `up` pixels above the floor.
 *
 * - `text` is what can be read from where she stands
 * - `leaves` if there is more to it with E: drawings, sums, yesterday's soup
 * - `art(pen, w, h)` draws under the words, `tall` px high, with the pen of `text/sketch.js`
 * @param {{ text?: string, leaves?: any, [more: string]: any }} options
 */
export function blackboard({
  text = '',
  leaves,
  art,
  tall = art ? 30 : 0,
  width = 84,
  stand = true,
  up = stand ? 16 : 28,
  ...more
}) {
  const inner = width - 14
  const words = text ? sizeOfText(text, 'plain', inner).h : 0
  const height = Math.max(34, words + tall + 16)
  const draw = still(width + 10, height + up + 4, (b, w, h) => {
    const x = w >> 1
    const top = h - up - height
    if (stand)
      for (const side of [-1, 1]) {
        const u = x + side * (width * 0.3)
        b.line(ink, u - 2, top + height - 4, u + side * 5 - 2, h - 3, 5)
        b.line('#9f514b', u - 1, top + height - 4, u + side * 5 - 1, h - 3, 3)
        b.line(rose, u - 1, top + height - 4, u + side * 5 - 1, h - 3)
      }
    b.d(ink, x - (width >> 1) - 1, top - 1, width + 2, height + 2)
    b.d('#7c4a4b', x - (width >> 1), top, width, height)
    b.d(peach, x - (width >> 1), top, width)
    b.d('#c9805a', x - (width >> 1), top + 1, 1, height - 1)
    b.d(ink, x - (width >> 1) + 3, top + 3, width - 6, height - 7)
    b.d('#39425c', x - (width >> 1) + 4, top + 4, width - 8, height - 9)
    // Wiped with a sleeve, often.
    for (let i = 0; i < 9; i++)
      b.d(
        '#465270',
        x - (width >> 1) + 6 + speck(i, 6) * (width - 40),
        top + 6 + speck(i, 7) * (height - 14),
        12 + speck(i, 8) * 14,
      )
    b.d(ink, x - (width >> 1) + 5, top + height - 3, width - 10, 3)
    b.d('#c9805a', x - (width >> 1) + 5, top + height - 3, width - 10)
    b.d('#e4edf0', x + (width >> 2), top + height - 5, 6, 2)
    b.d(peach, x + (width >> 2) - 9, top + height - 5, 4, 2)
    if (!art) return
    b.ctx.save()
    b.ctx.translate(x - (inner >> 1), top + 8 + words + (words ? 3 : 0))
    art(sketch(b, sheets.slate.inks), inner, tall)
    b.ctx.restore()
  })
  const page = leaves && register({ id: more.id, title: text, look: 'slate', leaves: [leaves].flat() })
  return {
    ...more,
    w: width,
    h: height + up,
    kind: {
      layer: -1,
      reach: 4,
      start: (it) => (it.beside = false),
      step: (it, w) => mention(it, w, text),
      prompt: () => (page ? 'Read' : null),
      use(it, w) {
        collect(w, page)
        w.read(page)
        return 'read'
      },
      paint(it, b, w) {
        draw(b.ctx, it.x, it.y)
        if (text)
          inscribe(b, w, text, it.x + 1, it.y - up - height + 9, { width: inner, color: '#e4edf0' })
      },
    },
  }
}
