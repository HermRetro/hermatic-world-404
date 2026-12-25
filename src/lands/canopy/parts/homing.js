// What a puzzle begins with lies there again as soon as nobody can see it any more. The kit waits until a load sleeps,
// and that is a screen farther than she goes to look for another way.
const unseen = { x: 380, y: 260 }
const patience = 3

const kind = {
  always: true,
  start(it) {
    it.away = 0
  },
  step(it, w, dt) {
    const load = (it.load ??= it.land.things.find((one) => one.name === it.of))
    const { hero: h } = w
    const seen = (x, y) => Math.abs(x - h.x) < unseen.x && Math.abs(y - h.y) < unseen.y
    const [x, y] = [load.homeX, load.homeY]
    const lost = load.under?.kind === 'ground' && Math.abs(load.x - x) + Math.abs(load.y - y) > 40
    const waits = lost && load !== w.carried && !seen(x, y) && !seen(load.x, load.y)
    it.away = waits ? it.away + dt : 0
    if (it.away < patience) return
    w.begin(load)
    w.lifted.delete(load)
  },
}
/** Brings the load `of` home from the ground once she has gone out of sight. */
export const homing = ({ of }) => ({ kind, of, free: true })
