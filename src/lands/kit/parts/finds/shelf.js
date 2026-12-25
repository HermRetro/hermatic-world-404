import { ink, rose, peach } from '../../../../art/brush.js'
import { drawingOf, lookOf } from './treasures.js'
import { glint } from './moment.js'

const R = Math.round

const cell = 20
const rack = {
  layer: -2,
  start(it, w) {
    it.ids = it.given.map((id) => (/^[^:]*\//.test(id) ? id : it.land.id + '/' + id))
    // What is hers but was never put up yet waits until she comes by.
    it.up = new Set(it.ids.filter((id) => w.found.has('shelf:' + it.id + '/' + id)))
    it.wait = 0
    it.last = null
  },
  step(it, w, dt) {
    it.wait -= dt
    if (it.wait > 0 || Math.abs(w.hero.x - it.x) > it.w / 2 + 24) return
    if (w.hero.y < it.y - it.h || w.hero.y > it.y + 80) return
    const next = it.ids.find((id) => !it.up.has(id) && w.found.has(id.split(':')[0]))
    if (!next) return
    it.wait = 0.42
    it.up.add(next)
    it.last = { id: next, at: w.time }
    w.found.add('shelf:' + it.id + '/' + next)
    w.noise(drawingOf(lookOf(next)).sound, it.x, it.y - it.h / 2)
    w.event ??= 'found'
    if (it.sets && it.up.size === it.ids.length) w.set(it.land, it.sets, true, true)
  },
  paint(it, b, w) {
    const { d } = b
    const left = R(it.x - it.w / 2)
    const top = R(it.y - it.h)
    const rows = Math.ceil(it.ids.length / it.across)
    d(ink, left - 1, top - 1, it.w + 2, it.h + 2)
    d('#3b2340', left, top, it.w, it.h)
    for (let j = 0; j < rows; j++) {
      const y = top + (j + 1) * cell
      d('#4c2c40', left + 2, y - cell + 3, it.w - 4, cell - 6)
      d(ink, left, y - 1, it.w, 4)
      d('#8a4a4c', left, y - 1, it.w, 2)
      d(rose, left, y - 1, it.w, 1)
    }
    for (const u of [left, left + it.w - 3]) {
      d('#6d3945', u, top, 3, it.h)
      d(rose, u, top, 1, it.h)
    }
    d(peach, left, top - 1, it.w, 1)
    for (const [i, id] of it.ids.entries()) {
      const x = left + 4 + (i % it.across) * cell + cell / 2
      const y = top + (Math.floor(i / it.across) + 1) * cell - 1
      const { draw, w: wide } = drawingOf(lookOf(id))
      if (!it.up.has(id)) {
        // Only the clean spot in the dust where it should stand.
        d('#6d5068', x - (wide >> 1) - 2, y, wide + 4, 1)
        d('#2b1c38', x - (wide >> 1), y, wide, 1)
        continue
      }
      const age = it.last?.id === id && !w.reduced ? w.time - it.last.at : 9
      draw(b, x, y - (age < 0.3 ? R(7 * (1 - age / 0.3)) : 0), 1)
      if (age < 0.6) glint(b, w, x, y, 8, 10)
    }
  },
}
/**
 * A shelf for what has been found. What she brings puts itself up when she comes near, one after the
 * other; where something is still missing there is only a clean spot in the dust.
 *
 *   s: shelf({ id: 'cabin', ids: ['burrows/spoon', 'mines/shell-2', 'edge/old-thing:key'] })
 *
 * - `ids` the finds, `spoon` of its own land or `mines/spoon` of another, with `:look` when the id does not
 *   say it
 * - `across` how many stand side by side, `sets` a signal kept once it is full
 * - it hangs at the wall: its letter is the middle of its lower edge
 */
export function shelf({ ids, across = 6, ...own }) {
  const many = Math.min(across, ids.length)
  return {
    kind: rack,
    free: true,
    given: ids,
    across,
    w: many * cell + 8,
    h: Math.ceil(ids.length / across) * cell + 3,
    ...own,
  }
}
