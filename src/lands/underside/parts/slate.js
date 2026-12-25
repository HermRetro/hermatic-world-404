import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { collect, drawn, has, register } from '../../kit/text/pages.js'
import { upended } from '../../kit/parts/loads/side.js'
import { beckon } from '../../kit/parts/notes/shared.js'
import drawings from '../drawings.js'
import { papers } from '../texts.js'

// Ren writes on slates, because chalk can be read under water. He leaves them where he had the thought, and there
// they stay; her book has a copy from the first time she reads one.
const sheets = drawn(papers, drawings)
const [wood, lit, dark] = ['#7a3357', '#b34a5f', '#24152f']
const face = still(18, 20, ({ d }) => {
  d(ink, 1, 0, 16, 20)
  d(wood, 2, 1, 14, 18)
  d(lit, 2, 1, 14, 1)
  d(lit, 2, 1, 1, 18)
  d(dark, 4, 3, 10, 13)
  d('#2b3550', 4, 3, 10, 12)
  for (const [y, w] of [
    [5, 7],
    [7, 8],
    [9, 5],
  ])
    d('#dfe8c4', 5, y, w)
  d('#ffcc87', 5, 12, 3, 2)
  d('#ffcc87', 9, 12, 2, 2)
})

const kind = {
  layer: 0,
  reach: 12,
  start(it) {
    it.glints = 0
    // Its letter is where its foot is, also on a ceiling.
    if (it.turned) it.y = it.homeY + it.h
  },
  step: (it, w) => !has(w, it.paper.id) && beckon(it, w),
  prompt: () => 'Read',
  use(it, w) {
    collect(w, it.paper)
    w.read(it.paper)
    return 'read'
  },
  paint(it, b) {
    const draw = () => face(b.ctx, it.x, it.y)
    if (it.turned) upended(it, b, draw)
    else draw()
  },
}

/** One of his three slates by its name in texts.js. It leans on whatever `turned` says is the ground. */
export const slate = (name, more = {}) => ({
  id: name,
  kind,
  paper: register({
    id: 'underside-' + name,
    title: sheets[name].title,
    look: 'slate',
    leaves: [sheets[name]],
  }),
  w: 16,
  h: 20,
  hang: !!more.turned,
  ...more,
})
