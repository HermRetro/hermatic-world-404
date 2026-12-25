import { meet } from '../fits.js'
import { leftOf, lineOf, wide } from '../line.js'

// Where one piece of the country ends and the next begins, the rail has a step if their hills have one. It
// clicks as it goes by whoever is there, and strikes a spark. Where they meet, nothing is to be heard.
const kind = {
  always: true,
  step(it, w) {
    const { land } = it
    const { hooks, speed } = lineOf(land)
    const h = w.hero
    const inside =
      !h.ride && h.x > land.left && h.x < land.right && h.y > land.top && h.y < land.bottom + 60
    const hook = hooks.findIndex((_, n) => leftOf(land, n) <= h.x && leftOf(land, n) + wide > h.x)
    const from = it.last
    it.last = hook
    if (!inside || !speed || hook === from || from === undefined || (from + 1) % 13 !== hook) return
    if (meet(hooks[from], hooks[hook])) return
    w.noise('knock', h.x, it.y, { soft: true })
    w.puff({
      x: h.x,
      y: it.y,
      vx: -40,
      vy: -30,
      spread: 30,
      count: 4,
      life: 0.35,
      colors: ['#ffcc87', '#fff3bb'],
    })
  },
}

export const joins = (land) => ({
  kind,
  id: 'joins',
  era: 'now',
  x: land[0] + 3200,
  y: land[1] + 38 * 16,
  free: true,
  w: 6400,
  h: 16,
})
