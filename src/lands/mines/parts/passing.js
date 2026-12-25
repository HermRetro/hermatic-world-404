// What a sound does as it goes by. Everything here is moved only when the ring arrives, so whoever runs can
// see her own steps come after her.

/** For a kind that listens: it remembers when a ring reached it last. `voice` for one that only hears its own. */
export const listening = {
  start(it) {
    it.reached = -99
  },
  hear(it, w, call) {
    if (!it.voice || call.voice === it.voice) it.reached = w.time
  },
}

/** 1 when the sound arrives, 0 `lasts` seconds later, in five steps. */
export const afterglow = (it, w, lasts) =>
  Math.ceil(5 * Math.max(0, 1 - (w.time - it.reached) / lasts)) / 5

/** Pixels aside for something on a cord that the sound has pushed. */
export function pushed(it, w, far = 3, lasts = 2.6) {
  const past = w.time - it.reached
  return w.reduced || past > lasts ? 0 : Math.sin(past * 7) * far * (1 - past / lasts)
}
