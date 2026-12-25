// A place that counts because she has sat there. Nothing marks it.
const long = 1.6

const kind = {
  start: (it) => (it.sat = 0),
  step(it, w, dt) {
    const h = w.hero
    const here =
      h.sit > 0.5 && !!h.ground && Math.abs(h.x - it.x) < it.w / 2 && Math.abs(h.y - it.y) < 10
    it.sat = here ? it.sat + dt : 0
    if (it.sat < long || w.kept(it)) return
    w.keep(it)
    w.noise('chime', it.x, it.y - 20)
    w.event ??= 'found'
  },
}

/** Kept as `<land>/<id>` once she has sat there for a while. */
export const quietPlace = ({ id, w = 64, ...more }) => ({ kind, id, w, h: 40, ...more })
