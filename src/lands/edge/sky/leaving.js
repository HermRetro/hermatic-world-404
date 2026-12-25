import { sound } from '../../kit/behind/stage.js'
import { smooth } from '../../kit/behind/marks.js'
import { still } from '../../kit/paint/decor.js'
import { piece } from '../look/distance.js'

// A meadow far off, and one square at its end that goes. It takes nine seconds until one hears that it has
// arrived. The next time somebody looks it comes up again and sits down where it was.
const R = Math.round
const [wide, deep] = [150, 58]
const [loose, lands, sounds, done] = [2.6, 8.4, 11.6, 13]
const block = { wide: 26, high: 22 }

export function leaving({ air, ...rest }) {
  const meadow = still(wide, deep + 34, (b) => piece(b, { x: 0, y: 8, wide, deep, air, seed: 23 }))
  const square = ({ d }, x, y) => {
    d(air.shade, x - 1, y - 1, block.wide + 2, block.high + 2)
    d(air.body, x, y, block.wide, block.high)
    d(air.lit, x, y, block.wide, 2)
    d(air.pale, x, y + 2, 3, block.high - 6)
    d(air.shade, x + block.wide - 8, y + 3, 8, block.high - 3)
    // Somebody had a table there, and a chair.
    d(air.shade, x + 9, y - 9, 16, 2)
    d(air.shade, x + 10, y - 7, 2, 7)
    d(air.shade, x + 22, y - 7, 2, 7)
    d(air.shade, x + 1, y - 13, 1, 13)
    d(air.shade, x + 2, y - 6, 5, 2)
    d(air.shade, x + 6, y - 4, 1, 4)
  }
  /** How far it has fallen after so many seconds. */
  const fallen = (age) => Math.max(0, age - loose) ** 2 * 11
  return {
    act: {
      name: 'leaving',
      fade: 0.1,
      start(it) {
        it.down = false
      },
      begin(it) {
        it.told = false
        it.back = it.down
      },
      hold(it) {
        it.down = !it.back
        it.over = it.age > 2
      },
      step(it, w) {
        if (!it.back && !it.told && it.age > sounds) {
          it.told = true
          sound(it, w, 'thud', { volume: 0.7 })
        }
        if (it.age < done) return
        it.down = !it.back
        it.over = true
      },
      stay(it, b, { w }) {
        const [x, y] = [R(it.x), R(it.y)]
        meadow(b.ctx, x, y + deep + 26)
        const age = !it.here || w.reduced ? (it.down ? lands : 0) : it.back ? done - it.age : it.age
        const far = fallen(age)
        if (age >= lands || far > 330) return
        const shakes = age > loose - 1.6 && age < loose ? Math.floor(age * 10) % 2 : 0
        b.ctx.save()
        b.ctx.globalAlpha *= 1 - smooth((far - 150) / 180)
        square(b, R(x + wide / 2 + 1 + far * 0.22) + shakes, R(y + far))
        b.ctx.restore()
      },
      paint() {},
    },
    ...rest,
  }
}
