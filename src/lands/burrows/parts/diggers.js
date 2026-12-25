const every = 21

const kind = {
  start(it) {
    it.next = 0
    it.n = 0
  },
  step(it, w) {
    if (w.ticks % 30 || w.time < it.next || w.line) return
    if (Math.abs(w.hero.x - it.x) > 190 || Math.abs(w.hero.y - it.y) > 150) return
    if (!it.next) return void (it.next = w.time + 6)
    it.next = w.time + every
    w.say(it.says[it.n++ % it.says.length], { ...it, y: it.y - 26 }, { murmur: true })
  },
}
/** Voices out of the wall behind the belt. `says` a list, one after another, for as long as she is near. */
export const diggers = ({ says, ...more }) => ({ kind, says, w: 60, h: 20, ...more })
