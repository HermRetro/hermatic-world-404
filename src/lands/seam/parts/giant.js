import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { wet } from './line.js'
import { fishImage } from './shoal.js'
import { across, floorOf, isWet, onSide, surface, underRoof } from './sides.js'
import { small } from './tank.js'

// What the cat has pushed into the tank, if it was one of the other books: a fish five times as large as it ought
// to be. It does what its title says, sees that it is too large for that, and waits until somebody takes it out.
const R = Math.round
const times = 5
const stays = 11

const images = new Map()
function large(name, frame, way) {
  const one = fishImage(name, frame, way)
  if (images.has(one)) return images.get(one)
  const made = canvas(one.width * times, one.height * times)
  const ctx = made.getContext('2d')
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(one, 0, 0, made.width, made.height)
  images.set(one, made)
  return made
}

/** How deep each of them wants to be, as a row, counted at its lower edge. */
const wants = { balloons: 9, moths: 12, hermits: 15 }
const touches = (w, x, y) =>
  y > floorOf(9) && [-30, 0, 30].some((u) => w.plane.filled(R(x + u), y, y + 1, false, wet))

/** Lets a book in that the cat has just pushed. */
export function pass(land, sunk) {
  Object.assign(land.state.giant, {
    sunk,
    title: sunk.title,
    x: across(sunk.notch),
    y: floorOf(1),
    dir: 1,
    for: 0,
    wetted: false,
    lies: false,
  })
}

const kind = {
  always: true,
  layer: 4,
  start(it) {
    it.title = it.sunk = null
    it.land.state.giant = it
    ;(it.land.state.inTank ??= []).push((b, glass) => {
      if (it.title) b.d('#ffc4a8', ...small(glass, it.x - 24, it.y - 40).map(R), 3, 2)
    })
  },
  step(it, w, dt) {
    if (!it.title) return
    it.for += dt
    const { sunk, title } = it
    if (it.for > stays) sunk.back = true
    // Taken out: up and away, faster than it came.
    if (sunk.back && it.land.state.sunk !== sunk) {
      it.y -= 620 * dt
      if (it.y < floorOf(0)) it.title = null
      return
    }
    if (!it.wetted && it.y > surface) {
      it.wetted = true
      if (isWet(w, it.x, it.y)) {
        w.noise('splash', it.x, surface, { size: 2, range: 1300 })
        const colors = ['#d5f2dc', '#5fb3ae']
        w.puff({
          x: it.x,
          y: surface,
          wide: 34,
          vy: -120,
          spread: 80,
          count: 20,
          gravity: 320,
          size: 2,
          colors,
        })
      }
    }
    if (it.lies) return
    const goal = wants[title] ? floorOf(wants[title]) : Infinity
    const step = Math.max(-60, Math.min(title === 'potatoes' ? 260 : 170, (goal - it.y) * 2)) * dt
    for (let n = R((it.part = (it.part ?? 0) + step)); n; n -= Math.sign(n)) {
      it.part -= Math.sign(n)
      if (n > 0 && touches(w, it.x, it.y + 1)) {
        it.lies = true
        if (isWet(w, it.x, it.y - 10)) w.call('thud', it.x, it.y, it, 500)
        break
      }
      it.y += Math.sign(n)
    }
    if (it.for < 2.4 && isWet(w, it.x, it.y) && Math.abs(w.hero.x - it.x) > 280)
      w.glance(it.x, Math.max(it.y - 30, floorOf(13)), 1.5)
    // Two strokes this way, two that way: there is not much sea for one like it.
    if (title === 'moths' || title === 'hermits') {
      it.dir = Math.sin(it.for * 1.1) < 0 ? -1 : 1
      it.x = across(sunk.notch) + 34 * (1 - Math.cos(it.for * 1.1)) * (title === 'moths' ? 1 : 0.6)
    }
  },
  paint(it, b, w, t) {
    if (!it.title) return
    const image = large(it.title, w.reduced ? 0 : Math.floor(t * 2), it.dir)
    const [from, to] = [it.x - image.width / 2, it.x + image.width / 2]
    onSide(b, it, wet, [from, to], () => {
      const draw = () => b.ctx.drawImage(image, R(from), R(it.y) - image.height)
      if (it.y < floorOf(14)) underRoof(b, w, [from, to], draw)
      else draw()
    })
  },
}
export const giant = () => ({ kind, id: 'giant', x: 0, y: 0, w: 80, h: 70, free: true })
