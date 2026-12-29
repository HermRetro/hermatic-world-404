import { places } from '../parts/arrow.js'
import { halo, hull, limb, once } from '../../kit/behind/marks.js'

// Something the size of the hills comes to the light at the back of the
// cabinet. The ears arrive first. Its passenger belongs to the nearer valley.
const R = Math.round
const [hide, shade, rose, edge] = ['#454474', '#393c6b', '#77608b', '#9983a1']
const [wide, tall] = [284, 232]

const shape = once(wide, tall, (b) => {
  // The far ear, shoulder, and cheek. Bury the lower edge behind the second ridge.
  b.disk(edge, 178, 50, 32, 36)
  b.disk(shade, 178, 52, 32, 36)
  b.disk(rose, 180, 52, 22, 26)
  b.disk(edge, 82, 137, 78, 63)
  b.disk(hide, 82, 140, 78, 64)
  b.disk(edge, 150, 109, 65, 66)
  b.disk(hide, 150, 112, 66, 67)
  hull(b, hide, [[4,140],[31,139],[164,125],[196,148],[214,231],[3,231],[10,206],[12,177]])
  hull(b, shade, [[5,156],[50,135],[97,151],[153,123],[176,147],[202,231],[3,231],[10,206],[12,177]])
  // A long nose. The chin above the pile is in shadow.
  limb(b, hide, [[180,98,34],[210,112,25],[231,120,17],[250,122,5]])
  limb(b, shade, [[188,137,11],[221,133,6],[240,129,2]])
  b.disk(rose, 250, 121, 7, 5)
  b.d(edge, 247, 118, 5, 1)
  // A nick at the top of the near ear.
  b.disk(edge, 119, 47, 41, 44)
  b.disk(hide, 119, 49, 41, 44)
  b.disk(rose, 122, 48, 33, 35)
  b.disk('#665582', 123, 57, 28, 27)
  b.disk(hide, 122, 81, 26, 9)
  for (let n = 0; n < 3; n++) b.d(hide, 98 + n * 2, 12 - n, 2, 4 + n)
  for (const [x, y] of [[63,85],[89,90],[172,68],[162,143],[42,133]]) {
    b.d('#575381', x, y, 7, 1)
    b.d('#575381', x - 3, y + 3, 4, 1)
  }
})

function supper(b, parcel, t) {
  const x = 226
  b.line('#282c56', 211, 128, x, 133, 2)
  b.line('#282c56', x - 1, 132, x - 1, 146, 4)
  b.line('#d09897', x - 1, 132, x - 1, 146, 2)
  if (parcel === 'big') {
    // Just the reflection of the sunset in the water.
    b.d(shade, x - 17, 144, 34, 29)
    b.d('#546789', x - 15, 146, 30, 25)
    b.disk('#f9b58d', x, 155, 6)
    b.d('#526686', x - 15, 156, 30, 15)
    for (let i = 0; i < 4; i++) {
      const drift = R(Math.sin(t * 2 + i) * 3)
      b.d(i % 2 ? '#ba899d' : '#f2c39d', x - 6 + drift + i, 158 + i * 3, 12 - i * 2, 1)
    }
  } else if (parcel === 'window') {
    hull(b, shade, [[x-20,155],[x,141],[x+20,155]])
    b.d(shade, x - 16, 155, 32, 19)
    for (const u of [-11,3]) {
      b.d('#eab694', x + u, 158, 7, 9)
      b.d(shade, x + u + 3, 158, 1, 9)
    }
  } else {
    b.disk(shade, x, 153, 10, 8)
    b.d('#ffcc87', x - 3, 150, 6, 4)
  }
}

export const visitor = (more) => ({
  act: {
    name: 'visitor',
    start(it) {
      it.rise = 0
    },
    step(it, w, dt) {
      const arrow = it.arrow ??= it.land.things.find((one) => one.name === 'arrow')
      if (!arrow) return
      const held = arrow.held
      if (held) {
        if (!it.rise) {
          const { crumb, sock } = it.land.kept
          it.way = (places[sock]?.x ?? arrow.x) < (places[crumb]?.x ?? arrow.x) ? -1 : 1
        }
        it.parcel = held.name ?? 'rider'
        it.x = arrow.x * it.layer.rate
        it.rise = Math.min(1, it.rise + dt * 0.55)
      } else it.rise = Math.max(0, it.rise - dt * 0.6)
      it.asleep = !!arrow.doze && arrow.doze !== 'nods'
    },
    // No travelling shadow in calm. The silhouette at the destination
    // still changes when she moves the crumb.
    hold(it, w) {
      this.step(it, w, 10)
      if (it.rise) it.x = (places[it.land.kept.sock] ?? places[1]).x * it.layer.rate
    },
    paint(it, b, s) {
      if (!it.rise || it.x < s.left - wide || it.x > s.right + wide) return
      const t = s.w.reduced ? 0 : s.t
      const y = it.layer.y * it.layer.rate - (tall - 38) * it.rise + Math.sin(2.6 * t) * 2
      const { ctx } = b
      ctx.save()
      ctx.globalAlpha *= 0.96 * it.rise
      ctx.translate(R(it.x), R(y))
      ctx.scale(it.way, 1)
      ctx.translate(-142, 0)
      ctx.drawImage(shape(), 0, 0)
      const blink = it.asleep || (t + 2) % 5.4 < 0.18
      if (blink) b.line(shade, 180, 93, 196, 90, 3)
      else {
        b.disk(shade, 188, 90, 7, 8)
        halo(ctx, 190, 88, 12, '#f6b08d')
        b.disk('#ffdcad', 190, 88, 3)
        b.d('#fff3bb', 191, 86, 2, 2)
      }
      const sniff = it.asleep ? 0 : R(2 * Math.sin(t * 6))
      for (let i = -1; i <= 1; i++)
        b.line(edge, 224, 120 + i*4, 277 - Math.abs(i)*3, 116 + i*16 + sniff, 1)
      supper(b, it.parcel, t)
      ctx.restore()
    },
  },
  ...more,
})
