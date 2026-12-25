import { holderOf, strays } from './holders.js'

// About as far as she can see.
const sight = { x: 380, y: 240 }

/**
 * What was brought from another land and lies about goes home when she has left the land it is in, as
 * soon as she does not see it any more. Only a hook or a niche keeps it there.
 */
export function gatherStrays(w, h) {
  const here = w.landOf(h.x, h.y - 8)
  for (const land of w.lands.values()) {
    if (land === here || !strays(land).size) continue
    for (const it of [...strays(land)]) {
      if (it.gone || it === w.carried || holderOf(it)) continue
      if (Math.abs(it.x - h.x) < sight.x && Math.abs(it.y - h.y) < sight.y) continue
      it.placed = null
      w.begin(it)
    }
  }
}
