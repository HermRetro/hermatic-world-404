import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { rippled, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, behindOf, seen, sound } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'

// Something goes by outside the windows, for a long time, and it is all one animal. Whoever sits down and lets it
// pass is looked at: an eye as large as a plate comes to the window, opens, and goes on again.
const R = Math.round
const [long, tall] = [900, 150]
const pace = 44
// Where its eye is, counted from its nose and from the middle of its body.
const eye = { x: 74, y: -6, r: 18 }
const c = {
  back: '#0d2331',
  side: '#143140',
  rim: '#2c6470',
  spot: '#0a1a28',
  belly: '#4a3440',
  pale: '#6b4a4e',
}

let image = null
function body() {
  if (image) return image
  image = canvas(long, tall)
  const { d, disk } = brush(image.getContext('2d'))
  const m = tall / 2
  for (let x = 0; x < long; x++) {
    // From the nose on the right: a flat head, a neck, shoulders, and then nothing but belly and tail.
    const s = long - 1 - x
    const nose = Math.sqrt(Math.min(1, s / 70))
    const tail = Math.min(1, (long - s) / 330)
    const half =
      m *
      nose *
      (0.78 - 0.1 * Math.exp(-(((s - 150) / 40) ** 2)) + 0.18 * smooth((s - 170) / 160)) *
      tail ** 0.7
    const top = m - half
    d(c.back, x, top, 1, 2 * half)
    d(c.rim, x, top, 1, 2)
    d(c.side, x, m - half * 0.35, 1, half * 0.9)
    d(c.belly, x, m + half * 0.5, 1, half * 0.5)
    d(c.pale, x, m + half * 0.5, 1, 1)
    if (x % 9 === 0) d(c.back, x, m + half * 0.55, 1, half * 0.4)
  }
  for (let n = 0; n < 60; n++) {
    const s = 170 + speck(n, 1, 6) * 600
    disk(c.spot, long - s, m - 40 + speck(n, 2, 6) * 44, 3 + speck(n, 3, 6) * 6, 2 + speck(n, 4, 6) * 4)
  }
  // Its smile goes under the eye and half round the head.
  for (let u = 0; u < 118; u++) d('#081624', long - 6 - u, m + 16 + 9 * Math.sin((u / 118) * 2.6), 1, 2)
  return image
}

/** `panes` are the middles of the windows, in the world: the eye comes to the nearest. */
export const flank = ({ panes, ...options }) => ({
  act: {
    name: 'flank',
    large: true,
    passes: true,
    fade: 1.2,
    lasts: 11,
    begin(it, w) {
      it.pane = panes.reduce((a, b) => (Math.abs(b.x - w.hero.x) < Math.abs(a.x - w.hero.x) ? b : a))
      // `x` is its nose.
      it.x = alongOf(it, w) * it.layer.rate - 340
      it.speed = pace
      it.lid = it.met = 0
      sound(it, w, 'great-breath', { volume: 0.4 })
    },
    hold(it, w) {
      it.pane ??= panes[0]
      it.x = behindOf(it, w, it.pane).x + eye.x
      it.lid = smooth((it.age - 3) / 1.5) * (1 - smooth((it.age - 8) / 1.5))
    },
    step(it, w, dt) {
      const goal = behindOf(it, w, it.pane).x + eye.x
      const looks = w.quiet === 1 && it.met < 7
      if (looks) {
        // Too late for its head: then it only stops, and one sees that it breathes.
        const way = goal - it.x
        const brisk = way > -260 ? Math.max(-70, Math.min(70, way * 1.4)) : 0
        it.speed += (brisk - it.speed) * Math.min(1, dt * 2)
        const there = Math.abs(way) < 5
        it.lid = toward(it.lid, there ? 1 : 0, dt * 0.8)
        if (there) it.met += dt
      } else {
        it.lid = toward(it.lid, 0, dt * 3.5)
        it.speed += ((it.lid > 0.05 ? 0 : pace) - it.speed) * Math.min(1, dt * 1.2)
      }
      it.x += it.speed * dt
      if (seen(it, w).x - long > 330) it.over = true
    },
    paint(it, { ctx, d, disk }, s) {
      const [x, y] = [R(it.x), R((it.pane ?? panes[0]).y - s.dy)]
      const t = s.t
      // Only what is near a window is drawn: the rest nobody can see.
      const left = Math.max(0, R(s.left - (x - long)))
      const right = Math.min(long, R(s.right - (x - long)))
      if (right <= left) return
      const swims = Math.min(1, Math.abs(it.speed) / pace)
      ctx.save()
      ctx.beginPath()
      ctx.rect(s.left, s.top, s.right - s.left, s.bottom - s.top)
      ctx.clip()
      rippled(
        ctx,
        body(),
        x - long,
        y - tall / 2,
        (u) => 3 * swims * Math.sin(u / 74 - t * 0.9) + 1.5 * Math.sin(t * 0.8),
      )
      ctx.restore()
      const [ex, ey] = [x - eye.x, y + eye.y + R(1.5 * Math.sin(t * 0.8))]
      const open = R(eye.r * smooth(it.lid ?? 0))
      if (open < 1) {
        // Shut it is one heavy fold.
        for (let u = -eye.r; u <= eye.r; u++) {
          const v = R(5 * Math.sqrt(1 - (u / (eye.r + 1)) ** 2))
          d(c.back, ex + u, ey - v, 1, 2 * v)
          d(c.spot, ex + u, ey + v, 1, 2)
          if (Math.abs(u) < 12) d(c.rim, ex + u, ey - v, 1, 1)
        }
        return
      }
      disk(c.spot, ex, ey, eye.r + 3)
      disk(c.side, ex, ey, eye.r + 1)
      // Amber, darker to its rim, with a pupil that lies like a leaf. It follows her.
      const to = Math.max(-6, Math.min(6, (s.w.hero.x - s.dx - ex) / 20))
      const across = (r) => (v) => (Math.abs(v) < r ? Math.sqrt(1 - (v / r) ** 2) * r : 0)
      const [ball, iris, glow] = [across(eye.r + 0.5), across(13), across(8)]
      for (let v = -open; v <= open; v++) {
        const out = R(ball(v))
        d('#54303f', ex - out, ey + v, 2 * out + 1, 1)
        const mid = R(iris(v))
        if (mid) d(v < -4 ? '#8a5a34' : '#b06e3c', ex - mid + to / 2, ey + v, 2 * mid + 1, 1)
        const near = R(glow(v))
        if (near) d(v < -2 ? '#c98446' : '#ed965b', ex - near + to / 2, ey + v, 2 * near + 1, 1)
        // Flecks, as in a stone.
        if (mid > 4) d('#6d3945', ex + to / 2 + ((v * 7) % mid), ey + v, 1, 1)
      }
      for (let u = -11; u <= 11; u++) {
        const v = Math.min(open, R(4.5 * Math.cos((u / 11.5) * 1.57)))
        d('#0a1524', ex + u + to, ey - v, 1, 2 * v + 1)
      }
      if (open > 9) {
        d('#fff3e6', ex - 8 + to, ey - 9, 4, 3)
        d('#ffcc87', ex + 5 + to, ey + 7, 2, 1)
      }
      // The lid hangs over it a little, however wide it is open.
      for (let u = -eye.r; u <= eye.r; u++) {
        const v = R(ball(u))
        const lid = Math.max(0, R(v - open + 3 + (Math.abs(u) > 9 ? 2 : 0)))
        d(c.back, ex + u, ey - v - 2, 1, lid + 2)
      }
      s.shine(ex, ey, 34, 0xffb46a, 0.4 * it.lid)
    },
  },
  ...options,
})
