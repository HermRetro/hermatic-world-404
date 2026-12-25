import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { loose } from '../../kit/parts/creatures/mouths.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { label } from '../../kit/parts/notes/label.js'
import { gnome } from '../../kit/parts/loads/gnome.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { labels, prints } from '../texts.js'
import { nameOf } from './case.js'

const R = Math.round
// Three seconds from something set down to something that has come of it.
const grows = 3

const earth = still(66, 12, (b) => {
  b.d(ink, 0, 3, 66, 9)
  b.d('#5a2f4c', 1, 3, 64, 8)
  for (let u = 1; u < 65; u++) {
    const h = R(1.4 + 1.4 * Math.sin(u * 0.55))
    b.d('#7a3f49', u, 3 - h, 1, h + 2)
    if (u % 9 === 3) b.d('#c57351', u, 3 - h, 2, 1)
  }
  for (const [u, v] of [[9, 7], [24, 8], [41, 6], [55, 8]]) b.d('#d6b28c', u, v, 2, 1) // prettier-ignore
})

const roll = (b, x, y) => {
  b.disk(ink, x, y, 5, 4)
  b.disk('#c57351', x, y, 4, 3)
  b.d('#ffcc87', x - 2, y - 2, 4, 1)
  b.d('#fff3bb', x - 1, y, 1, 1)
}
/** What comes of what was planted, drawn over the earth. `u` from 0 to 1 is how far it has got. */
const crops = {
  loaf(b, x, y, u) {
    const tall = R(26 * u)
    b.d('#54303f', x - 1, y - tall, 3, tall)
    for (const [dx, dy, r] of [
      [-11, 15, 9],
      [10, 17, 9],
      [0, 25, 11],
      [-4, 13, 8],
    ]) {
      // prettier-ignore
      if (dy > tall + 4) continue
      b.disk(ink, x + dx, y - dy, r + 1, r - 1)
      b.disk('#3d4a50', x + dx, y - dy, r, r - 2)
      b.disk('#56685a', x + dx - 1, y - dy - 2, r - 3, r - 5)
      b.d('#7d8a63', x + dx - 3, y - dy - r + 3, 4, 1)
    }
    if (u === 1) for (const [dx, dy] of [[-14, 15], [12, 13], [3, 28], [-3, 17], [9, 23]]) roll(b, x + dx, y - dy) // prettier-ignore
  },
  boot(b, x, y, u) {
    // A pair at last, and neither of them hers.
    for (const [dx, big] of [
      [-12, 1],
      [10, 0],
    ]) {
      // prettier-ignore
      const h = R((14 + 8 * big) * u)
      b.d(ink, x + dx - 5, y - h - 1, 9, h + 1)
      b.d('#54303f', x + dx - 4, y - h, 7, h)
      b.d('#7b4442', x + dx - 4, y - h, 2, h)
      if (u < 1) continue
      b.d(ink, x + dx - 5, y - 8, 15 + 3 * big, 8)
      b.d('#54303f', x + dx - 4, y - 7, 13 + 3 * big, 5)
      b.d('#c57351', x + dx - 4, y - 2, 13 + 3 * big, 1)
      b.d('#fff3bb', x + dx + 1, y - h + 4, 3, 1)
      b.d('#7d8a63', x + dx - 1, y - h - 6, 1, 6)
      b.d('#b3ab70', x + dx, y - h - 6, 4, 2)
    }
  },
  lantern(b, x, y, u, calm, t) {
    const tall = R(34 * u)
    for (let v = 0; v < tall; v++) b.d('#56685a', x + R(3 * Math.sin(v * 0.17)), y - v, 2, 1)
    if (u < 1) return
    for (const [dx, dy, ripe] of [
      [-14, 18, 0],
      [13, 23, 1],
      [0, 34, 0],
    ]) {
      // prettier-ignore
      b.line('#56685a', x + 1, y - dy - 5, x + dx, y - dy - 6, 1)
      b.d(ink, x + dx - 4, y - dy - 5, 9, 11)
      b.d('#7d8a63', x + dx - 3, y - dy - 4, 7, 9)
      b.d(ripe ? '#e8c95e' : '#b3ab70', x + dx - 2, y - dy - 2, 5, 5)
      b.d('#dcd58c', x + dx - 3, y - dy - 5, 7, 1)
    }
    emit(b.ctx, x + 13, y - 23, 26, '#cfe08a', calm ? 0.5 : 0.45 + 0.08 * Math.sin(t * 1.3))
  },
  other(b, x, y, u) {
    const tall = R(11 * u)
    b.d('#7d8a63', x, y - tall, 2, tall)
    if (u < 1) return
    b.d('#b3ab70', x - 6, y - 12, 6, 3)
    b.d('#b3ab70', x + 2, y - 14, 6, 3)
  },
}

const sorts = new Set(['loaf', 'gnome', 'boot', 'lantern', 'stone'])
const sortOf = (one) => (sorts.has(one.what) ? one.what : one.what === 'toast' ? 'loaf' : 'other')

function clear(it, w) {
  for (const part of it.parts ?? []) w.remove(part)
  it.parts = []
}

/** What stands in the bed as a thing of its own: three gnomes, or a stone somebody has polished. */
function bring(it, w) {
  const { planted } = it.land.kept
  const add = (thing, dx) => it.parts.push(w.add(it.land, { ...thing, x: it.x + dx, y: it.y }))
  const name = planted === 'other' ? labels.other : labels[planted === 'boot' ? 'loanBoot' : planted]
  add(label({ text: name.join('\n'), look: 'stake', width: 84, up: 6 }), 40)
  if (planted === 'gnome') for (const dx of [-20, 0, 20]) add(fixed(gnome()), dx)
  if (planted === 'stone') add(polished, 0)
}
// They grow here, and are not to be carried off. They have seen her all the same.
const fixed = (one) => ({ ...one, kind: { ...one.kind, prompt: () => null, wants: () => null } })
const polished = (() => {
  const one = fixed(stone())
  const { paint } = one.kind
  return {
    ...one,
    kind: {
      ...one.kind,
      paint(it, b, w, t) {
        paint(it, b, w, t)
        const [x, y] = [R(it.x), R(it.y)]
        b.d('#fff3bb', x - 4, y - 11, 4, 1)
        b.d('#fff3bb', x - 5, y - 10, 1, 3)
        const u = w.reduced ? 0.4 : (t * 0.35) % 1
        if (u > 0.5) return
        const v = R(7 * Math.sin((u / 0.5) * Math.PI) - 3)
        if (v < 1) return
        b.d('#ffffff', x + 4 - v, y - 11, 2 * v + 1, 1)
        b.d('#ffffff', x + 4, y - 11 - v, 1, 2 * v + 1)
      },
    },
  }
})()

function plant(it, w, one) {
  const sort = sortOf(one)
  if (w.carried === one) {
    w.carried = null
    w.hero.carry = false
  }
  // The thing itself is back where it always lies.
  w.begin(one)
  it.land.kept.planted = sort
  it.since = w.time
  it.ready = false
  w.noise('dig', it.x, it.y)
  w.puff({ x: it.x, y: it.y - 3, vy: -50, spread: 34, wide: 16, count: 14, gravity: 220, colors: ['#7a3f49', '#5a2f4c', '#c57351'] }) // prettier-ignore
}

const kind = {
  always: true,
  reach: 22,
  layer: 0,
  start(it) {
    it.since = -99
    it.ready = false
    it.pushed = -99
    it.parts ??= []
  },
  prompt: (it, w) => (w.meets(it) && it.land.kept.planted ? prints.pull : null),
  wants: (it, w, one) => (w.meets(it) && !it.land.kept.planted && nameOf(one) ? 'Plant' : null),
  use(it, w) {
    if (w.carried) {
      plant(it, w, w.carried)
      return 'drop'
    }
    clear(it, w)
    it.land.kept.planted = ''
    w.noise('pop', it.x, it.y - 6)
    w.puff({ x: it.x, y: it.y - 6, vy: -90, spread: 60, wide: 14, count: 16, gravity: 320, colors: ['#7d8a63', '#7a3f49', '#ffcc87'] }) // prettier-ignore
    return 'operate'
  },
  step(it, w) {
    const { planted } = it.land.kept
    if (planted && !it.ready && w.time - it.since > grows) {
      it.ready = true
      clear(it, w)
      bring(it, w)
      if (it.since > 0) {
        w.noise('pop', it.x, it.y - 10)
        ring(w, it.land, it.x, it.y - 16, { from: 6, to: 34 })
        done(w, it, { y: it.y - 16 })
      }
    }
    if (planted || w.ticks % 6 || !w.meets(it)) return
    for (const one of w.awake)
      if (
        one.what &&
        one.what !== 'seed' &&
        loose(w, one) &&
        one.loose > 0.5 &&
        Math.abs(one.x - it.x) < 28 &&
        Math.abs(one.y - it.y) < 6
      )
        // prettier-ignore
        return plant(it, w, one)
  },
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    earth(b.ctx, x, y + 6)
    const { planted } = it.land.kept
    if (!planted) return
    const u = Math.min(1, (w.time - it.since) / grows)
    if (planted === 'gnome' || planted === 'stone') {
      if (u < 1) for (const dx of planted === 'stone' ? [0] : [-20, 0, 20]) b.disk('#7a3f49', x + dx, y, 7, 1 + R(5 * u)) // prettier-ignore
      return
    }
    crops[planted](b, x, y - 1, w.reduced && u < 1 ? 0.5 : u, w.reduced, t)
  },
}

/**
 * The bed that will take anything. Whatever load is set down in it goes home at once, and three seconds later there
 * stands what has come of it: `kept.planted` of the land. Before `when` it has a hole in it.
 */
export const plantBed = (more = {}) => ({ kind, w: 66, h: 14, ...more })
