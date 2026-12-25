import { poses } from '../../../kit/behind/marks.js'
import { groundAt } from '../../../kit/behind/stage.js'

// A man on the ridge. He goes on only while she sits, and stops as soon as somebody looks up. Where he is going is
// straight behind the foot of the Needle, and there he stays.
const pace = 7
const [coat, side, rim, skin] = ['#33294a', '#47405a', '#e6c28a', '#d9a07c']

const figure = poses(30, 40, (b, n) => {
  const { d } = b
  const stride = [0, 3, 0, -3][n % 4]
  d(coat, -3 + stride, -9, 3, 9)
  d(coat, 1 - stride, -9, 3, 9)
  for (let v = 0; v < 15; v++) d(coat, -4 - (v >> 3), -23 + v, 8 + (v >> 2), 1)
  d(side, -4, -22, 2, 12)
  d(rim, -5, -22, 1, 9)
  d(skin, -2, -27, 5, 4)
  d(coat, -5, -28, 11, 2)
  d(coat, -3, -36, 7, 8)
  d(rim, -5, -28, 2, 1)
  d(rim, -3, -36, 1, 8)
  // An umbrella for a stick. Standing he leans on it.
  if (n > 3) d(coat, 7, -16, 1, 16)
  else for (let v = 0; v < 13; v++) d(coat, 5 + (v >> 1), -17 + v, 1, 2)
  d(coat, 6, -17, 3, 1)
})

export const topHat = {
  name: 'topHat',
  start(it, w) {
    it.far = it.goal * it.layer.rate - it.homeX
    it.gone = w.kept(it) ? it.far : 0
    it.walks = false
  },
  step(it, w, dt) {
    it.walks = w.hero.sit > 0.4 && it.gone < it.far && it.near
    if (!it.walks) return
    it.gone = Math.min(it.far, it.gone + pace * dt)
    if (it.gone === it.far) w.keep(it)
  },
  // Without motion he is found a third of the way farther each time she sits down.
  hold(it, w) {
    const sits = w.hero.sit > 1.5
    if (sits && !it.sat) it.gone = Math.min(it.far, it.gone + it.far / 3)
    it.sat = sits
    if (it.gone === it.far && !w.kept(it)) w.keep(it)
  },
  paint(it, { ctx }) {
    const x = it.homeX + it.gone
    const n = it.walks ? Math.floor(it.gone / 3) % 4 : 4
    figure(ctx, x, groundAt(it, x) + 2, n)
  },
}
