// Where loads are that are not at home: held by something, or lying about in another land.

/** What the places of a land hold. Forgotten with everything else when a game is loaded. */
export const holders = (it) => (it.land.state.holders ??= new Map())
/** What holds a thing: a hook, a niche, a beak. */
export const holderOf = (it) => {
  const held = it.land?.state.holders
  return held && held.size ? held.get(it) : undefined
}

/** Loads of other lands that lie about in this one. */
export const strays = (land) => (land.state.strays ??= new Set())

// About as far as she can see.
const sight = { x: 380, y: 240 }

/**
 * What was brought from another land and lies about goes home when she has left the land it is in, as
 * soon as she does not see it any more. Only a hook or a niche keeps it there. Beside the old trails it
 * waits longer, see `reach.js`.
 */
export function gatherStrays(w, h) {
  const here = w.landOf(h.x, h.y - 8)
  for (const land of w.lands.values()) {
    if (land === here || !land.sheet || !strays(land).size) continue
    for (const it of [...strays(land)]) {
      if (it.gone || it === w.carried || holderOf(it)) continue
      if (Math.abs(it.x - h.x) < sight.x && Math.abs(it.y - h.y) < sight.y) continue
      it.placed = null
      w.begin(it)
    }
  }
}
