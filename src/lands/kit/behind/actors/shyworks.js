import { airs } from '../tones.js'
import { cog } from '../layers/built.js'
import { halo, once } from '../marks.js'
import { groundAt, seen, sound } from '../stage.js'

const ink = '#0f1229'
const R = Math.round
const S = Math.sin

/**
 * A machine that only runs while she looks the other way. The moment she turns round it stands still and
 * pretends. Its gauge creeps up; after `need` seconds of not being watched it is finished: it whistles,
 * its lamp stays on for good and `sets` is set.
 */
export function shyworks({ need = 24, air = airs.ember.mid, lamp = '#ffb46b', ...rest } = {}) {
  const large = cog(30, air)
  const little = cog(17, air)
  const frame = once(190, 130, (b) => {
    b.ctx.translate(95, 122)
    const { d, disk, line } = b
    d(air.shade, -80, -5, 160, 12)
    d(air.rim, -80, -5, 158)
    // Boiler with its chimney on the right, a trestle for the wheels on the left.
    d(air.shade, 22, -62, 46, 58)
    d(air.body, 22, -62, 31, 58)
    disk(air.shade, 45, -62, 23, 9)
    disk(air.body, 42, -61, 19, 7)
    for (const y of [-52, -14]) {
      d(air.rim, 21, y, 48, 1)
      d(air.shade, 21, y + 1, 48, 3)
      for (let x = 24; x < 68; x += 6) d(air.rim, x, y + 1)
    }
    d(air.shade, 50, -104, 13, 40)
    d(air.body, 50, -104, 8, 40)
    d(air.rim, 47, -106, 18, 2)
    d(air.shade, 47, -104, 19, 3)
    d(ink, 28, -30, 16, 14)
    for (const x of [-52, 0]) {
      line(air.shade, x, -44, x - 13, -5, 5)
      line(air.shade, x, -44, x + 13, -5, 5)
      line(air.rim, x - 1, -44, x - 14, -5)
    }
    d(air.shade, -76, -5, 4, -60)
  })
  return {
    act: {
      name: 'shyworks',
      start(it, w) {
        it.done = it.told = w.kept(it)
        it.keeps = true
        it.gauge = it.done ? 1 : 0
        it.run = it.cranked = 0
        it.startled = 9
      },
      hold(it, w, dt) {
        this.work(it, w, dt)
      },
      work(it, w, dt) {
        const { x } = seen(it, w)
        const alone = it.near && !it.done && x * w.hero.dir < -20
        if (!alone && it.run > 0.5 && !it.done) {
          sound(it, w, 'clank', { volume: 0.7 })
          it.startled = 0
        }
        // It starts carefully and stops at once.
        it.run = alone ? Math.min(1, it.run + dt * 0.8) : 0
        it.startled += dt
        it.gauge = Math.min(1, it.gauge + (it.run * dt) / need)
        if (it.gauge < 1 || it.done) return
        it.done = true
        sound(it, w, 'whistle', { range: 1600 })
      },
      step(it, w, dt) {
        this.work(it, w, dt)
        const before = Math.floor(it.cranked)
        it.cranked += dt * 1.5 * (it.done ? 0.5 : it.run)
        if (Math.floor(it.cranked) !== before && it.near) sound(it, w, 'gears', { volume: 0.5 })
      },
      paint(it, b, s) {
        const { ctx, d, disk, line } = b
        const x = R(it.x)
        const foot = R(groundAt(it, it.x)) - 3
        const hot = it.run > 0 || it.done
        const n = Math.floor(it.cranked * 8)
        const step = (k) => ((k % 8) + 8) % 8
        ctx.drawImage(frame(), x - 95, foot - 122)
        // What is caught in the middle of a move shivers once and is quiet.
        const caught = !s.w.reduced && it.startled < 0.3 ? 1 : 0
        const y = foot - 44 - caught
        const crank = it.cranked * 0.8
        const px = x - 52 + 19 * Math.cos(crank)
        const py = y + 19 * S(crank)
        large(ctx, x - 52, y, step(n))
        little(ctx, x, y, step(-n * 2))
        const rod = x + 24 + 5 * Math.cos(crank)
        line(air.shade, px, py, rod, foot - 38, 4)
        line(air.rim, px, py - 1, rod, foot - 39, 1)
        disk(air.rim, px, py, 2)
        // The fire door, the gauge, the lamp on top.
        d(hot ? lamp : '#4d3040', x + 30, foot - 28, 12, 10)
        if (hot) {
          d('#fff3bb', x + 32, foot - 24 - (n % 2), 7, 4)
          halo(ctx, x + 36, foot - 24, 22, lamp)
          s.shine(x + 36, foot - 24, 34, lamp, 0.7)
        }
        disk(ink, x + 45, foot - 40, 7)
        disk('#e7c9a0', x + 45, foot - 40, 5)
        const a = Math.PI * (0.85 + 1.3 * it.gauge)
        line(ink, x + 45, foot - 40, x + 45 + 4 * Math.cos(a), foot - 40 + 4 * S(a))
        if (it.done) {
          halo(ctx, x - 26, foot - 62, 16, lamp)
          s.shine(x - 26, foot - 62, 22, lamp, 0.6)
        }
        d(ink, x - 29, foot - 67, 7, 9)
        d(ink, x - 27, foot - 59, 3, 18)
        d(it.done ? '#fff3bb' : '#5d3a55', x - 28, foot - 65, 5, 6)
        // Smoke that was already out cannot be taken back.
        const smoke = hot ? 1 : Math.max(0, 1 - it.startled / 2.5)
        for (let k = 0; k < 6 && smoke > 0; k++) {
          const age = hot ? (it.cranked * 0.4 + k / 6) % 1 : Math.min(1, k / 6 + it.startled * 0.1)
          const tone = age * (2 - smoke) < 0.5 ? '77' : '33'
          disk(
            air.rim + tone,
            x + 56 + age * 16 + 3 * S(k * 2 + age * 5),
            foot - 110 - age * 34,
            4 + age * 7,
            3 + age * 4,
          )
        }
      },
    },
    ...rest,
  }
}
