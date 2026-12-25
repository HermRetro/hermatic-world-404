import { px, py } from '../look/places.js'

// Remembers what she has seen, so that whoever is asked about it later knows that she knows.
const close = (a, x, y, far) => Math.abs(a.x - x) < far && Math.abs(a.y - y) < far * 0.7

const kind = {
  always: true,
  start(it) {
    const find = (name) => it.land.things.find((one) => one.name === name)
    it.others = { otter: find('otter'), newt: find('newt') }
    it.pots = it.land.things.filter((one) => one.name?.startsWith('pot-'))
  },
  // The first time the Baths run empty.
  marked(it, w, { control }) {
    if (control === 'plug' && it.land.kept.b === 0) w.set(it.land, 'emptied', true, true)
  },
  step(it, w) {
    if (w.ticks % 30) return
    const { land, others } = it
    const h = w.hero
    const saw = (name) => w.on(land, 'saw-' + name) || w.set(land, 'saw-' + name, true, true)
    if (!w.gear.has('cable') && close(h, others.otter.x, others.otter.y, 210)) saw('otter')
    const pot = { b: 'pot-baths', n: 'pot-nave', w: 'pot-pump' }[land.kept.eel]
    if (it.pots.some((one) => one.name === pot && close(h, one.x, one.y, 90))) saw('eel')
    const upon = h.y < py(37) && h.y > py(33) && h.x > px(16) && h.x < px(60)
    if (upon && land.kept.newt === 't' && Math.abs(others.newt.x0 - h.x) < 180) saw('newt')
  },
}

/** Stands nowhere; one is enough. */
export const witness = () => ({ kind, id: 'witness', x: 0, y: 0, w: 1, h: 1, free: true })
