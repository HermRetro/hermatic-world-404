/** A place that counts as found once she stands in it. `w` and `h` say how large it is, its foot in the middle. */
const kind = {
  step(it, w) {
    const h = w.hero
    if (w.kept(it) || !h?.ground || h.old || !w.meets(it) || !w.touching(it, h, 0)) return
    w.keep(it)
    w.event ??= 'secret'
    w.noise('secret', h.x, h.y - 16)
    it.then?.(w, it)
  },
}
export const spot = (more) => ({ kind, free: true, ...more })
