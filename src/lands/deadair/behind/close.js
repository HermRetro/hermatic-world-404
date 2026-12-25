import { alongOf, behindOf, lift } from '../../kit/behind/stage.js'
import { hull, limb, once } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { names, stood } from './where.js'

// Between her and whoever is watching works a crew that nobody has told to go home. In the calm rooms one sees
// them, as long as they do not notice.
const [dark, edge, rim] = ['#0a0e20', '#242c50', '#46527e']
const S = Math.sin

// A microphone on a pole is let down into the picture. As soon as she stands still it is pulled up again.
const fur = once(300, 130, (b) => {
  limb(b, dark, [
    [298, 0, 3],
    [70, 88, 2.5],
  ])
  for (let n = 0; n < 9; n++) b.d(edge, 110 + n * 20, 70 - n * 8, 6, 1)
  b.disk(dark, 50, 98, 34, 15)
  for (let n = 0; n < 60; n++) {
    const a = b.rnd() * 6.28
    const [x, y] = [50 + Math.cos(a) * 33, 98 + S(a) * 14]
    b.d(dark, x, y, 1, 4 + b.rnd() * 7)
    if (n % 3 === 0) b.d(y < 98 ? rim : edge, x, y, 1, 3)
  }
})
const crew = [names.interval, names.standby, names.duct]
const boom = {
  rooms: crew,
  comes: { after: 5, chance: 0.6, rest: 40 },
  act: {
    name: 'boom',
    passes: true,
    begin(it, w) {
      it.low = 0
      it.side = w.hero.dir
    },
    hold(it) {
      it.low = 0.6
    },
    step(it, w, dt) {
      const seen = stood(it, w) > 1.2 || it.age > 16
      // They stay in the calm rooms.
      if (!it.near) it.over = true
      it.low = toward(it.low, seen ? 0 : 1, dt * (seen ? 0.9 : 0.35))
      if (it.age > 2 && it.low === 0) it.over = true
      const at = behindOf(it, w, { x: w.hero.x + it.side * 150, y: w.hero.y - lift - 210 })
      it.x += (at.x - it.x) * Math.min(1, it.age < 0.1 ? 1 : dt * 2)
      it.y = at.y
    },
    paint(it, { ctx }) {
      const image = fur()
      ctx.save()
      ctx.translate(Math.round(it.x), Math.round(it.y - 130 + 104 * it.low))
      ctx.scale(it.side < 0 ? -1 : 1, 1)
      ctx.drawImage(image, -50, 0)
      ctx.restore()
    },
  },
}

// A studio camera on its wheels goes past close in front, and whoever sits on it turns the lens after her. It is so
// near that its wheels are under the picture, and it passes below her face and the screens.
const dolly = once(250, 230, (b) => {
  const { d, disk } = b
  for (const x of [46, 128, 204]) {
    disk(dark, x, 216, 15)
    disk(edge, x, 216, 6)
    disk(dark, x, 216, 4)
  }
  d(dark, 26, 188, 200, 20)
  d(edge, 26, 188, 200, 1)
  d(dark, 112, 96, 24, 96)
  d(rim, 112, 100, 1, 86)
  // The camera itself, its hood and its lamp that is not lit.
  d(dark, 90, 48, 86, 50)
  d(rim, 90, 48, 86, 1)
  hull(b, dark, [
    [174, 56],
    [212, 42],
    [212, 100],
    [174, 90],
  ])
  d(edge, 211, 44, 1, 54)
  disk(dark, 116, 40, 17)
  disk(dark, 150, 38, 20)
  disk(edge, 150, 38, 4)
  d(edge, 104, 26, 20, 1)
  // Somebody with headphones, bent to the finder.
  hull(b, dark, [
    [30, 190],
    [26, 128],
    [46, 96],
    [76, 92],
    [98, 116],
    [82, 190],
  ])
  disk(dark, 74, 76, 17, 19)
  disk(edge, 72, 78, 5, 7)
  d(rim, 62, 57, 22, 1)
  d(rim, 32, 118, 1, 40)
})
const camera = {
  rooms: [names.interval, names.standby],
  comes: { after: 12, chance: 0.5, rest: 200 },
  act: {
    name: 'dolly',
    large: true,
    passes: true,
    lasts: 5,
    begin(it, w) {
      it.way = w.hero.dir
      const at = { x: w.hero.x - it.way * (w.reduced ? 260 : 480), y: w.hero.y + 200 }
      Object.assign(it, behindOf(it, w, at))
      w.noise('wheels', w.hero.x - it.way * 200, w.hero.y, { volume: 0.5 })
    },
    hold() {},
    step(it, w, dt) {
      it.x += it.way * 120 * dt
      it.over = !it.near || (it.x - alongOf(it, w) * it.layer.rate) * it.way > 460
    },
    paint(it, { ctx }) {
      ctx.save()
      ctx.translate(Math.round(it.x), Math.round(it.y))
      ctx.scale(it.way, 1)
      ctx.drawImage(dolly(), -125, -230)
      ctx.restore()
    },
  },
}

export const close = [boom, camera]
