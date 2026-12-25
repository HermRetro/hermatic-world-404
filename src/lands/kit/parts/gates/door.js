import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink, peach, cream } from '../../../../art/brush.js'
import { wayOf } from '../../keys.js'
import { crouch, fits, stature } from '../../body.js'
import { size } from '../../tiles.js'
import { looks, sheet, shelf, bar, dust, spring } from '../movers/machinery.js'
import { counting, knock, polite, showKnocks, silence } from './knocks.js'
import { prompts } from '../../../words.js'

const R = Math.round

const drawDoor = {
  wood(b, w, h, c) {
    b.d(c.base, 1, 1, w - 2, h - 1)
    for (let x = 1; x < w - 2; x += 7) {
      b.d(c.mid, x, 1, 5, h - 1)
      b.d(c.light, x, 1, 1, h - 1)
      b.d(ink, x + 6, 1, 1, h - 1)
      b.d(c.base, x + 2, 9 + ((x * 5) % 13), 1, 7)
    }
    for (const y of [7, h - 13]) {
      b.d(ink, 1, y - 1, w - 5, 6)
      b.d('#656985', 1, y, w - 6, 3)
      b.d('#efc49a', 1, y, w - 6, 1)
    }
  },
  iron(b, w, h, c) {
    b.d(c.base, 1, 1, w - 2, h - 1)
    b.d(c.mid, 1, 1, w - 6, h - 1)
    b.d(c.light, 1, 1, 2, h - 1)
    for (let y = 4; y < h; y += 14) {
      b.d(ink, 1, y + 9, w - 2, 1)
      for (let x = 4; x < w - 3; x += 6) b.d(c.rim, x, y, 1, 1)
    }
    b.d(ink, w / 2 - 5, 9, 10, 9)
    for (let x = -4; x < 4; x += 3) b.d(c.light, w / 2 + x, 10, 1, 7)
  },
  stone(b, w, h, c) {
    b.d(c.dark, 1, 1, w - 2, h - 1)
    b.d(c.base, 1, 1, w - 4, h - 3)
    b.d(c.mid, 1, 1, w - 11, h - 6)
    b.d(c.light, 1, 1, 2, h - 9)
    b.d(c.light, 1, 1, w - 5, 2)
    b.disk(ink, w / 2, 19, 6)
    b.disk(c.light, w / 2, 19, 5)
    b.disk(ink, w / 2 + 2, 18, 4)
    bar(b, ink, w - 6, h - 17, w - 11, h - 9)
  },
  brass(b, w, h, c) {
    b.d(c.base, 1, 1, w - 2, h - 1)
    b.d(c.mid, 1, 1, w - 7, h - 1)
    b.d(c.light, 2, 1, 4, h - 1)
    b.disk(ink, w / 2, 16, 8)
    b.disk(c.light, w / 2, 16, 7)
    b.disk('#27506e', w / 2, 16, 5)
    b.d('#86ffdc', w / 2 - 3, 13, 2, 3)
    b.d(ink, 3, h - 16, w - 7, 12)
    b.d(c.base, 4, h - 15, w - 9, 10)
  },
}
const leaf = shelf((tall, style) => {
  const h = tall * size - 3
  return sheet(28, h, (b) => {
    b.d(ink, 0, 0, 28, h)
    drawDoor[style](b, 28, h, looks[style])
    b.d(looks[style].rim, 1, 1, 26, 1)
    b.disk(ink, 23, h * 0.56, 2)
    b.d(cream, 22, h * 0.56 - 1, 2, 2)
  })
})

const inTheWay = (w, it) => {
  for (const other of w.boxes) {
    if (other.thing === it || other.ledge) continue
    if (
      other.left < it.x + 6 &&
      other.right > it.x - 6 &&
      other.top < it.y &&
      other.bottom > it.y - it.h
    )
      return true
  }
  const h = w.hero
  return Math.abs(h.x - it.x) < 15 && h.y > it.y - it.h && h.y - 34 < it.y
}

// Low on her knees before a door she could open, she knocks instead. In a crawl, where she cannot get up, she
// opens it from there.
const kneels = (w, h = w.hero) => h.low && !w.carried && fits(w, h, R(h.x), R(h.y), stature)
const knocking = (it, w) => it.shut && (it.replies === 'opens' || kneels(w))
const barred = (it, w) => (it.side && it.side !== sideOf(it, w)) || !w.meets(it)
const sideOf = (it, w) => (w.hero.x < it.x ? 'left' : 'right')
const word = (it, w) => {
  if (knocking(it, w) || (it.shut && it.held && barred(it, w))) return prompts.knock
  if (it.shut) return prompts.open
  return it.keep ? null : prompts.close
}

// Away from her.
function open(it, w) {
  it.shut = false
  it.closing = false
  it.fold = sideOf(it, w) === 'left' ? 1 : -1
  if (it.keep) w.keep(it)
  w.call('creak', it.x, it.y - 20, it, 180)
  dust(w, it.x, it.y, 8, 5)
}

const doorKind = {
  reach: 12,
  mark: (it, w) => (it.shut && !w.meets(it) ? 'left' : null),
  start(it, w) {
    it.shut = !w.kept(it)
    it.swing = it.shut ? 0 : 1
    it.swingV = it.rattle = 0
    it.fold = -it.away
    it.held = it.opens = false
    it.guest = null
    silence(it)
  },
  // Somebody of the land goes through, and it falls shut behind them.
  admit(it, w, who) {
    if (!it.shut || !w.meets(it)) return
    it.shut = it.closing = false
    it.fold = who.x < it.x ? 1 : -1
    it.guest = who
    w.call('creak', it.x, it.y - 20, it, 120)
  },
  box: (it) => (it.shut ? { left: it.x - 5, top: it.y - it.h, right: it.x + 5, bottom: it.y } : null),
  // A loose one gives way to whoever leans on it, also on her knees.
  push(it, w, h, input) {
    if (!it.loose || !it.shut || barred(it, w)) return
    const way = wayOf(input)
    if (way !== Math.sign(it.x - h.x) || Math.abs(it.x - h.x) > 16) return
    if (h.y > it.y - it.h && h.y - (h.low ? crouch : stature) < it.y) open(it, w)
  },
  // Its knob, and then the leaf as it goes away from her.
  grip(it, h) {
    const side = h.x < it.x ? -1 : 1
    return [it.x + side * (7 - 9 * clamp(it.swing, 0, 1)), it.y - 22]
  },
  prompt: word,
  // Also with something on her head. Down and E lays that at her feet, and what takes it comes first.
  wants: (it, w) => (w.hero.low ? null : word(it, w)),
  first: (it, w) => (w.carried ? -6 : 0),
  use(it, w) {
    if (!it.shut) {
      if (inTheWay(w, it)) return 'locked'
      it.shut = true
      it.closing = true
      return 'operate'
    }
    if (knocking(it, w)) return knock(it, w)
    if (barred(it, w)) {
      // It gives a little and holds. Whoever is behind it has heard that.
      it.rattle = 0.3
      it.held = true
      knock(it, w)
      return 'locked'
    }
    open(it, w)
    return 'operate'
  },
  step(it, w, dt) {
    it.rattle = Math.max(0, it.rattle - dt)
    if (counting(it, w, dt) === (it.code ?? polite) && it.replies) {
      if (it.sets) w.set(it.land, it.sets, true, true)
      it.opens = it.replies === 'opens'
    }
    // It answers first and opens then.
    if (it.opens && !it.answers.length) {
      it.opens = false
      if (it.shut) open(it, w)
    }
    if (it.guest && Math.abs(it.guest.x - it.x) > 26 && !inTheWay(w, it)) {
      it.guest = null
      it.shut = it.closing = !w.kept(it)
    }
    const before = it.swing
    spring(it, 'swing', it.shut ? 0 : 1, dt, 90, 13)
    if (it.closing && before > 0.04 && it.swing <= 0.04) {
      it.closing = false
      w.call('thud', it.x, it.y, it, 120)
    }
  },
  paint(it, b, w) {
    const { x, y, h, style, fold } = it
    const c = looks[style]
    const frame = looks[style === 'wood' ? 'wood' : 'stone']
    const shake = it.rattle > 0 && !w.reduced ? Math.sign(Math.sin(it.rattle * 55)) : it.jolt > 0 ? 1 : 0
    b.d('#0c1129', x - 6, y - h, 12, h)
    const wide = R(28 * Math.min(1, Math.max(0, it.swing)))
    if (wide > 6) {
      // Turned towards us the leaf is as wide as it is open.
      const from = fold > 0 ? x + 3 : x - 3 - wide
      b.d(ink, from - 1, y - h + 2, wide + 2, h - 2)
      for (let u = 0; u < wide; u++) {
        const at = R((u * 28) / wide)
        leaf(it.tall, style)(
          b.ctx,
          from + u - (fold > 0 ? at : 27 - at),
          y - h + 3,
          0,
          h - 3,
          fold > 0 ? at : 27 - at,
          (fold > 0 ? at : 27 - at) + 1,
        )
      }
    } else if (it.loose) hanging(b, x + shake, y, h, c)
    else {
      b.d(ink, x - 5 + shake, y - h, 10, h)
      b.d(c.base, x - 4 + shake, y - h, 8, h)
      b.d(c.mid, x - 4 + shake, y - h, 5, h)
      b.d(c.light, x - 4 + shake, y - h, 2, h)
      for (const v of [9, h - 13]) {
        b.d(ink, x - 5 + shake, y - h + v, 10, 5)
        b.d('#efc49a', x - 4 + shake, y - h + v + 1, 8, 1)
        b.d('#656985', x - 4 + shake, y - h + v + 2, 8, 2)
      }
      for (const side of [-1, 1]) {
        b.d(ink, x + side * 6 - 1 + shake, y - 25, 3, 5)
        b.d(cream, x + side * 6 - 1 + shake, y - 24, 2, 2)
      }
    }
    for (const u of [-9, 6]) {
      b.d(ink, x + u - 1, y - h - 1, 5, h + 1)
      b.d(frame.base, x + u, y - h, 3, h)
      b.d(frame.light, x + u, y - h, 1, h)
    }
    b.d(ink, x - 12, y - h - 7, 24, 9)
    b.d(frame.mid, x - 11, y - h - 6, 22, 6)
    b.d(frame.rim, x - 11, y - h - 6, 22, 1)
    if (it.side) bolt(it, b, x + shake)
  },
  near: showKnocks,
}

// Shut, but only by its upper hinge: it hangs aslant, and there is a gap under it.
function hanging(b, x, y, h, c) {
  for (let v = 0; v < h - 4; v++) {
    const u = x + R((v * 3) / h) - 2
    b.d(ink, u - 5, y - h + v, 10, 1)
    b.d(c.base, u - 4, y - h + v, 8, 1)
    b.d(c.mid, u - 4, y - h + v, 5, 1)
    b.d(c.light, u - 4, y - h + v, 2, 1)
  }
  b.d(ink, x - 4, y - 4, 10, 1)
  b.d(ink, x - 7, y - h + 6, 10, 5)
  b.d('#efc49a', x - 6, y - h + 7, 8, 1)
  b.d('#656985', x - 6, y - h + 8, 8, 2)
  // The lower one has come off, and its nail is still in the wood.
  b.d('#efc49a', x + 1, y - 12, 1, 1)
}

// A bar on brackets, on the side it can be lifted from. Open, it leans there.
function bolt(it, b, x) {
  const way = it.side === 'left' ? -1 : 1
  const y = it.y
  if (!it.shut) {
    bar(b, ink, x + way * 13, y - 26, x + way * 17, y - 1, 5)
    bar(b, '#9f514b', x + way * 13 + 1, y - 25, x + way * 17 + 1, y - 2, 3)
    bar(b, peach, x + way * 13 + 1, y - 25, x + way * 17 + 1, y - 2)
    return
  }
  const from = way < 0 ? x - 17 : x + 5
  for (const v of [-31, -17]) {
    b.d(ink, from, y + v, 13, 7)
    b.d('#6d3945', from + 1, y + v + 1, 11, 5)
    b.d('#c57351', from + 1, y + v + 1, 11, 2)
    b.d(peach, from + 1, y + v + 1, 11, 1)
  }
  b.d(ink, from + 4, y - 35, 5, 27)
  b.d('#656985', from + 5, y - 34, 3, 25)
  b.d('#efc49a', from + 5, y - 34, 1, 25)
}

/**
 * A door she opens by hand. With a `side` it opens only from there and then stays
 * open for good: the way home.
 *
 * - `side` 'left', 'right'; where she has to stand; a bar lies on that side
 * - `style` 'wood', 'iron', 'stone', 'brass'
 * - `when` a signal without which it stays locked
 * - `keep` stays open for good; without it she can close it again
 * - `tall` squares
 * - `loose` hangs by one hinge and opens by itself when she walks or crawls against it
 * - `replies` 'answers' three knocks with three, or 'opens' to them and to nothing else; `code` is another
 *   number than three, and `sets` a signal kept for good once it has
 *
 * Any door can be knocked at: by trying it while it is locked, or with Down held and E. See `knocks.js`.
 *
 * @param {any} [options]
 */
export function door({ side, style = 'wood', when, keep = true, tall = 3, ...more } = {}) {
  const away = side === 'right' ? 1 : -1
  return { kind: doorKind, side, style, when, keep, tall, away, w: 20, h: tall * size, ...more }
}
