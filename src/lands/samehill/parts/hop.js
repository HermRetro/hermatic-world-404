// When the small hill comes down hard, everything that lies loose on the large one leaves the ground for a
// moment, and she does too.
const near = 640

/** @param {any} w @param {any} from the thing it comes from, which stays where it is */
export function hopAll(w, from) {
  const h = w.hero
  w.shake = Math.max(w.shake ?? 0, 0.18)
  for (const it of w.awake) {
    if (it === from || it === w.carried || it.weight === undefined || !it.under) continue
    if (Math.abs(it.x - from.x) > near) continue
    it.vy = -175
    it.under = null
  }
  if (!h.ground || h.ride || h.hold) return
  h.vy = -175
  h.flung = true
  h.ground = null
}
