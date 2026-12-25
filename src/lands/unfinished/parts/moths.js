import { cream, ink } from '../../../art/brush.js'

// Moths of thin paper. They were in the drawer, and since it opens one of them sits on every ring that is empty, as if it
// were a flower. When she comes near it goes up, turns round her head and comes back; and if she carries a pot it
// sits down on that and stays.
const R = Math.round
const S = Math.sin
const shy = 34

const empty = (land) =>
  land.things.filter((one) => one.kind.outline && one.mouth && !one.real && !one.turn)

function moth({ d }, x, y, open, dir, tone) {
  const wide = open ? 5 : 2
  d(ink, x - wide - 1, y - 5, 2 * wide + 3, 6)
  d(tone, x - wide, y - 4, wide, 3)
  d(tone, x + 1, y - 4, wide, 3)
  d('#8fa9cc', x - wide, y - 1, wide, 1)
  d('#8fa9cc', x + 1, y - 1, wide, 1)
  d(ink, x, y - 5, 1, 6)
  d(cream, x + dir, y - 6)
}

const kind = {
  always: true,
  layer: 4,
  start(it, w) {
    it.gaps = new Map()
    it.out = w.found.has(it.after)
    it.at = -99
    it.sits = 0
  },
  step(it, w, dt) {
    if (!it.out) {
      if (!w.found.has(it.after)) return
      it.out = true
      it.at = w.time
      w.noise('moth', it.x, it.y)
      w.noise('wood', it.x, it.y)
    }
    const h = w.hero
    it.sits = Math.max(0, Math.min(1, it.sits + (w.carried?.what === 'pot' ? dt * 0.8 : -dt * 2)))
    if (w.ticks % 6) return
    for (const one of empty(it.land)) {
      if (Math.abs(one.x - h.x) > 400 || Math.abs(one.y - h.y) > 260) continue
      const near = Math.hypot(one.x - h.x, one.y - 10 - (h.y - 17)) < shy
      const was = it.gaps.get(one.name) ?? 0
      it.gaps.set(one.name, Math.max(0, Math.min(1, was + (near ? 0.12 : -0.03))))
    }
  },
  paint(it, b, w, t) {
    if (!it.out) return
    const age = w.time - it.at
    // Out of the drawer all at once, each to somewhere else.
    if (age < 5 && !w.reduced)
      for (let n = 0; n < 13; n++) {
        const a = n * 2.4
        const far = age * (26 + ((n * 17) % 23))
        moth(
          b,
          R(it.x + Math.cos(a) * far * 1.4 + 9 * S(age * 5 + n)),
          R(it.y - 14 * age + S(a) * far * 0.6 + 7 * S(age * 7 + n * 2)),
          S(age * 12 + n) > 0,
          n % 2 ? 1 : -1,
          n % 3 ? cream : '#c9d4dc',
        )
      }
    const h = w.hero
    for (const one of empty(it.land)) {
      if (Math.abs(one.x - h.x) > 400 || Math.abs(one.y - h.y) > 260 || one.seen?.(one, w) === false)
        continue
      const up = it.gaps.get(one.name) ?? 0
      const n = one.name.length
      const [x, y] = [one.x + 2, one.y - 10]
      const round = w.reduced ? 0 : t * 3 + n
      moth(
        b,
        R(x + up * 22 * S(round)),
        R(y - up * (20 + 8 * S(round * 1.7))),
        up > 0 ? w.reduced || S(t * 13 + n) > 0 : S(t * 0.9 + n * 3) > 0.6,
        n % 2 ? 1 : -1,
        cream,
      )
    }
  },
  near(it, b, w, t) {
    const one = w.carried
    if (!it.out || it.sits < 0.5 || one?.what !== 'pot') return
    moth(b, R(one.x) + 1, R(one.y - one.h) + 1, S(t * 0.8) > 0.7, w.hero.dir, cream)
  },
}

/** `after` the name in the save from which on they are out. It stands where they come from. */
export const moths = (options) => ({ kind, w: 16, h: 8, free: true, ...options })
