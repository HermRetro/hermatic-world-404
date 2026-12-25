import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { mention, sizeOfText } from '../notes/shared.js'
import { write } from '../../text/write.js'
import { curio } from './curios.js'
import { glint } from './moment.js'

const R = Math.round

const high = 24
const wide = 118
const stone = { base: '#6a6787', lit: '#8f8ba4', dark: '#454163', rim: '#c5b6b1' }

// What it has shown since which visit is one name in the save: `shown:odd:marsh#3`.
const shownAs = (id) => 'shown:' + id + '#'
function shownSince(w, id) {
  const mark = shownAs(id)
  for (const name of w.found) if (name.startsWith(mark)) return Number(name.slice(mark.length))
  return null
}

const stand = {
  layer: -1,
  start(it, w) {
    it.since = shownSince(w, it.shows.id)
    it.up = -9
    it.open = 0
  },
  step(it, w, dt) {
    const { hero } = w
    const away = Math.abs(hero.x - it.x)
    const level = hero.y > it.y - 60 && hero.y < it.y + 20
    if (it.since === null) {
      if (!level || away > 30 || !w.found.has(it.shows.id)) return
      it.since = w.visits(it.land.id)
      it.up = w.time
      w.found.add(shownAs(it.shows.id) + it.since)
      w.noise('plinth-stone', it.x, it.y - high)
      w.event ??= 'found'
    }
    const goal = level && away < 17 ? 1 : 0
    it.open = w.reduced
      ? goal
      : it.open + Math.sign(goal - it.open) * Math.min(Math.abs(goal - it.open), dt * 5)
    mention(it, w, lines(it, w).join(' '))
  },
  paint(it, b, w) {
    const x = R(it.x)
    const y = R(it.y)
    pedestal(b, x, y, it.since !== null)
    if (it.since === null) return
    const { draw, w: across, h } = curio(it.shows.art)
    const age = w.reduced ? 9 : w.time - it.up
    draw(b, x, y - high - (age < 0.3 ? R(8 * (1 - age / 0.3)) : 0), 1)
    if (age < 0.8) glint(b, w, x, y - high, across, h)
    emit(b.ctx, x, y - high - h / 2, 22, gold, 0.4)
  },
  near(it, b, w) {
    if (it.since !== null && it.open > 0) card(it, b, w)
  },
}

/** The first line at once. The second when enough visits have passed, or once its signal is on. */
function lines(it, w) {
  const { wrong, right } = it.shows
  const { when = 1 } = right ?? {}
  const known =
    right && (typeof when === 'number' ? w.visits(it.land.id) >= it.since + when : w.meets(it, when))
  return known ? [wrong, right.text] : [wrong]
}

function pedestal({ d }, x, y, full) {
  const { base, lit, dark, rim } = stone
  d(ink, x - 14, y - high - 1, 28, 6)
  d(base, x - 13, y - high, 26, 4)
  d(lit, x - 13, y - high, 24, 2)
  d(rim, x - 13, y - high, 26)
  d(ink, x - 10, y - high + 5, 20, high - 9)
  d(base, x - 9, y - high + 5, 18, high - 9)
  d(lit, x - 9, y - high + 5, 3, high - 9)
  d(dark, x + 5, y - high + 5, 4, high - 9)
  d(dark, x - 9, y - high + 5, 18)
  d(ink, x - 13, y - 5, 26, 5)
  d(base, x - 12, y - 4, 24, 4)
  d(lit, x - 12, y - 4, 24)
  // The card on its front. Empty until there is something to say.
  d(ink, x - 6, y - 16, 12, 9)
  d('#f3e0bb', x - 5, y - 15, 10, 7)
  d('#cfa982', x - 5, y - 9, 10)
  d(peach, x, y - 16)
  if (full)
    for (const [v, long] of [
      [-13, 7],
      [-11, 5],
    ])
      d('#4b3a63', x - 4, y + v, long)
  // Where it should stand the dust has been wiped away.
  else d(cream, x - 5, y - high, 10)
}

// The card, held out larger while she stands before it.
function card(it, b, w) {
  const { d } = b
  const [wrong, right] = lines(it, w).map((text) => sizeOfText(text, 'small', wide - 12))
  const gap = 5
  const text = wrong.h + (right ? gap * 2 + right.h : 0)
  const w2 = Math.max(wrong.w, right?.w ?? 0) + 13
  const tall = Math.max(1, R((text + 10) * it.open))
  const left = R(it.x) - (w2 >> 1)
  const top = R(it.y) - high - curio(it.shows.art).h - 12 - tall
  d(ink, left - 1, top - 1, w2 + 2, tall + 2)
  d('#f3e0bb', left, top, w2, tall)
  d(cream, left, top, w2)
  d('#cfa982', left, top + tall - 1, w2)
  if (it.open < 1) return
  const x = R(it.x)
  write(b, it.shows.wrong, x, top + 5, {
    font: 'small',
    align: 'center',
    color: '#2a2140',
    width: wide - 12,
  })
  if (!right) return
  const y = top + 5 + wrong.h + gap
  d('#cfa982', x - 8, y - 1, 16)
  // Added later, in another ink.
  write(b, it.shows.right.text, x, y + gap - 1, {
    font: 'small',
    align: 'center',
    color: '#a45658',
    width: wide - 12,
  })
}

/**
 * A pedestal that shows one odd thing. What she has found puts itself up when she comes near, and the card
 * says what it is, wrongly. After `right.when` more visits a second line stands under it.
 *
 *   1: plinth(odds.marsh), 2: plinth(odds.edge)
 *
 * - takes the same `{ id, art, wrong, right }` as `odd`. `right.when` is a number of visits to the land the
 *   plinth stands in, counted from the one it was put up on, or a signal
 */
export function plinth({ id, art, wrong, right, ...own }) {
  return { kind: stand, w: 28, h: high, ...own, shows: { id, art, wrong, right } }
}

/** How many odd things she has found, for a room that opens with their number. */
export const oddCount = (w) => {
  let n = 0
  for (const name of w.found) if (name.startsWith('odd:')) n++
  return n
}
