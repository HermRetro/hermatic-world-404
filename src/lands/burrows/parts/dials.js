import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { toward } from '../../kit/numbers.js'
import { picture } from '../../kit/parts/switches/pictures.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { riddle, scrawl } from './riddles.js'

const R = Math.round
const pane = 15

// What the moles call the twelve things in the cases, in the order of the cases.
export const names = [
  'moon',
  'key',
  'tree',
  'boat',
  'mouse',
  'fish',
  'bell',
  'house',
  'star',
  'eye',
  'wave',
  'sun',
]

// Three of them the kit has no picture of.
const own = {
  boat: ['.....#.....', '.....##....', '.....#+#...', '.....#++#..', '.....#+++#.', '.....#.....', '###########', '.#########.', '..+++++++..', '...........', '##.###.###.'], // prettier-ignore
  mouse: ['...........', '...........', '..##.......', '..###..##..', '...######..', '..#########', '.####+#####', '.########+.', '#.+######..', '#..++.++...', '.###.......'], // prettier-ignore
  wave: ['...........', '...####....', '..#...##...', '.#...+..#..', '.#..##..#..', '#...+..+#..', '#......#...', '#.....#..##', '##...+..#++', '###########', '+++++++++++'], // prettier-ignore
}
const [tone, shade] = ['#3a2236', '#9f514b']
const dyes = { '#': tone, '+': shade }
/** One of the twelve names as a picture, its middle at `x, y`. */
const face = (b, name, x, y) =>
  own[name] ? plot(b, own[name], dyes, x - 5, y - 5) : picture(b, name, x, y, tone, shade)

const drum = still(pane, pane * (names.length + 1), (b) => {
  for (const [n, name] of [...names, names[0]].entries()) {
    const v = n * pane
    b.d('#e8c79a', 0, v, pane, pane)
    b.d('#fff3bb', 0, v + 2, pane, 6)
    b.d('#cfa982', 0, v + 12, pane, 3)
    b.d(shade, 0, v, pane, 1)
    face(b, name, 7, v + 7)
  }
})
const frame = still(20, 30, (b) => {
  b.d(ink, 0, 0, 20, 30)
  b.d('#7b4442', 1, 1, 18, 29)
  b.d('#c57351', 1, 1, 18, 2)
  b.d('#ffcc87', 1, 1, 18, 1)
  b.d('#54303f', 16, 3, 3, 27)
  b.d(ink, 2, 4, 17, 17)
  for (const u of [3, 15]) b.d('#ffcf6d', u, 24, 2, 2)
  b.ctx.clearRect(3, 5, pane, pane)
})

/** What shows of a drum that stands `at` some face, in a pane whose upper edge has its middle at `x, y`. */
function turned(b, at, x, y) {
  const n = names.length
  const from = R((((at % n) + n) % n) * pane)
  b.ctx.save()
  b.ctx.beginPath()
  b.ctx.rect(x - 7, y, pane, pane)
  b.ctx.clip()
  drum(b.ctx, x + 0.5, y - from + pane * (n + 1))
  b.ctx.restore()
}

const kind = {
  layer: -1,
  reach: 4,
  start(it) {
    it.at = it.land.kept.dials[it.n]
    it.open = 0
  },
  prompt: (it, w) => (w.on(it.land, it.locked) ? null : 'Turn'),
  use(it, w) {
    // Crouching turns it back, for whoever has gone one too far.
    const { dials } = it.land.kept
    const way = w.hero.downFor > 0 ? -1 : 1
    dials[it.n] = (dials[it.n] + way + names.length) % names.length
    if (Math.abs(it.at - dials[it.n]) > names.length / 2) it.at += way > 0 ? -names.length : names.length
    w.noise('ratchet', it.x, it.y - 20)
    return 'operate'
  },
  step(it, w, dt) {
    const goal = it.land.kept.dials[it.n]
    const before = it.at
    it.at = w.reduced ? goal : toward(it.at, goal, dt * 6)
    if (before !== goal && it.at === goal) w.noise('clank', it.x, it.y - 20, { soft: true })
    const near = Math.abs(w.hero.x - it.x) < 10 && Math.abs(w.hero.y - it.y) < 20 ? 1 : 0
    it.open = w.reduced ? near : toward(it.open, near, dt * 6)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    turned(b, it.at, x, y - 25)
    b.d('#54303f', x - 7, y - 25, pane, 1)
    frame(b.ctx, x, y)
    if(it.land.state.pins?.[it.n]===it.land.kept.dials[it.n]){
      b.d(ink,x-3,y-5,7,5)
      b.d('#ffcf6d',x-2,y-4,5,4)
      b.d('#fff3bb',x-1,y-3,3,2)
    }
    // The worn drawing that belongs to it hangs on a nail over it.
    scrawl(b, it.n, x, y - 34)
  },
  near(it, b) {
    if (it.open <= 0) return
    const [x, y] = [R(it.x), R(it.y) - 58]
    riddle(b, it.n, x, y, it.open)
    if (it.open < 1) return
    // She stands before the drum herself, so it is held out as well.
    b.d(ink, x + 27, y - 9, 19, 19)
    b.d('#ffcf6d', x + 28, y - 8, 17, 17)
    turned(b, it.at, x + 36, y - 7)
  },
}

/** One of the four drums of the archive, `n` from 0. It stands for good once `locked` is on. */
export const namedDial = ({ n, locked, ...more }) => ({ kind, n, locked, w: 18, h: 30, ...more })
