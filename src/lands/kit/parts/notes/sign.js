import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, violet, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'
import { still } from '../../paint/decor.js'
import { sizeOf } from '../../text/write.js'
import { collect, register } from '../../text/pages.js'
import { stuffs, sizeOfText, inscribe, mention } from './shared.js'

const R = Math.round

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

export function panel(b, { x, y, wide, tall, stuff }) {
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
