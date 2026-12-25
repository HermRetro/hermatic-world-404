import { ink, violet, rose, peach, cream } from '../../../../art/brush.js'
import { shapes, shadeOf, plot } from './pictures.js'
import { entrust, holderOf } from './holders.js'
import { loanOf } from './lent.js'
import { split } from './pile.js'
import { upended } from '../../paint/upended.js'
import { renamed } from '../../renamed.js'
import { prompts } from '../../../words.js'

const R = Math.round
const edge = 4
const over = 10

// Where a load ends up in each kind of place, counted from the foot of the thing,
// and what the button says.
const looks = {
  shelf: { w: 34, h: 22, seat: () => 0, word: prompts.place, paint: shelf, back: true },
  hook: { w: 20, h: 32, seat: (size) => size - 24, word: prompts.hang, paint: hook, back: true },
  niche: { w: 32, h: 34, seat: () => -3, word: prompts.place, paint: niche, back: true },
  pedestal: { w: 28, h: 22, seat: () => -22, word: prompts.place, paint: pedestal },
  hands: { w: 28, h: 36, seat: () => -34, word: prompts.give, paint: hands },
}

/**
 * A place that waits for one load and sets a signal once it is there. The missing thing shows as a
 * worn shape on the wall, or cut into the stone.
 *
 * - `takes` the name of a load ('crate', 'lantern', 'gnome' …), its id, a list of those, or `(load, w) => bool`
 * - `sets` the signal, on for as long as the load is there
 * - `keep` holds it for good, also in the save. The load may come from any land
 * - `back` with `keep`: it stays there in the save, but she may take it again, and then that is forgotten
 * - `look` 'shelf', 'hook', 'niche' on a wall, 'pedestal' or 'hands' (a statue) on the ground
 * - `turned: true` stands on its head and takes only what falls upwards
 * - `onTake(it, w, load)` whenever something is put there
 */
export function rest({
  takes,
  sets,
  keep = false,
  back = false,
  look = 'niche',
  onTake = null,
  ...more
}) {
  renamed('rest', more, { style: 'look' })
  const place = looks[look]
  const names = typeof takes === 'function' ? [] : [takes].flat()
  const fitting = (load, w) =>
    typeof takes === 'function' ? takes(load, w) : names.includes(load.what) || names.includes(load.name)
  const paint = (it, b) => {
    const shape = shapes.get(names[0])
    place.paint(b, R(it.x), R(it.y), it.has, (x, y, tone, dark) => {
      if (it.has || !shape) return
      const put = (color, u, v) =>
        b.ctx.drawImage(shadeOf(shape, color), x - shape.w / 2 - edge + u, y - shape.h - over + v)
      for (const [u, v] of around) put(tone, u, v)
      put(dark, 0, 0)
    })
  }
  return {
    ...more,
    w: place.w,
    h: place.h,
    sets,
    free: more.free ?? place.back,
    kind: {
      layer: place.back ? -1 : 0,
      reach: 16,
      fast: keep && !back,
      keeps: keep,
      start: (it) => (it.has = null),
      // Its load goes with it and comes back with it, and so does the signal.
      leave(it, w) {
        it.left = !keep && !!it.has
        if (it.left && sets) w.set(it.land, sets, false)
      },
      step(it, w) {
        if (it.left && it.has && sets) w.set(it.land, sets, true)
        it.left = false
        if (!keep || it.has || !w.kept(it)) return
        const mine = given(it, w) ?? (loanOf(w, it) ? null : loose(it, w, fitting))
        if (!mine) return
        mine.gone = false
        entrust(w, mine, it)
        mine.slipX = mine.slipY = 0
      },
      seat(it, one) {
        const x = R(it.x)
        const y = R(it.y)
        return [x, it.turned ? y - it.h - place.seat(one.h) + one.h : y + place.seat(one.h)]
      },
      prompt: (it) => (it.has && (!keep || back) ? prompts.take : null),
      wants: (it, w, one) =>
        !it.has && !it.turned === !one.turned && fitting(one, w) ? place.word : null,
      use(it, w) {
        if (!w.carried) return w.gear.tools.carry.lift(it.has)
        const one = split(w.carried)
        if (one === w.carried) w.carried = null
        entrust(w, one, it)
        w.call('knock', it.x, it.y - it.h / 2, it, 160)
        onTake?.(it, w, one)
        return 'operate'
      },
      paint(it, b) {
        if (it.turned) upended(it, b, () => paint(it, b))
        else paint(it, b)
      },
    },
  }
}

// The load the save names. Where its land has not been read yet, that is asked for.
function given(it, w) {
  const loan = loanOf(w, it)
  if (!loan) return null
  const [id, name] = loan
  const land = w.lands.get(id)
  if (!land) {
    w.wanted.add(id)
    return null
  }
  return land.things.find((one) => one.name === name && !holderOf(one))
}

// Older saves only say that something was put there.
const loose = (it, w, fitting) =>
  it.land.things.find(
    (one) =>
      !one.gone && one !== w.carried && one.weight !== undefined && !holderOf(one) && fitting(one, w),
  )
const around = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
]

function shelf({ d }, x, y, has, missing) {
  missing(x, y, '#6b4456', '#1a1f3f')
  for (const u of [-13, 10]) {
    d(ink, x + u - 1, y, 5, 10)
    d(rose, x + u, y + 4, 1, 5)
    d('#6d3746', x + u + 1, y + 4, 2, 3)
  }
  d(ink, x - 18, y - 1, 36, 6)
  d('#9f514b', x - 17, y, 34, 4)
  d('#6d3746', x - 17, y + 3, 34)
  d(peach, x - 17, y, 34)
  // The middle of the board is worn pale.
  d(cream, x - 7, y, 14)
  d(ink, x - 3, y + 2, 5)
}

function hook({ d, line }, x, y, has, missing) {
  const top = y - 32
  if (has) {
    d(ink, x - 1, top + 5, 3, 5)
    d('#d48a59', x, top + 5, 1, 4)
  } else missing(x, y - 6, '#6b4456', '#1a1f3f')
  // A plate with two nails, an arm with a stay below it, and the hook bent up at its end.
  d(ink, x - 14, top - 5, 7, 19)
  d(violet, x - 13, top - 4, 5, 17)
  d('#8a7f9e', x - 13, top - 4, 1, 17)
  d(peach, x - 13, top - 4, 5)
  d(ink, x - 11, top - 2)
  d(ink, x - 11, top + 10)
  line(ink, x - 9, top + 9, x - 3, top + 1, 3)
  d(ink, x - 9, top - 1, 14, 4)
  d('#8a7f9e', x - 8, top, 12, 2)
  d(peach, x - 7, top, 6)
  line('#8a7f9e', x - 8, top + 9, x - 3, top + 2)
  d(ink, x - 2, top + 2, 5, 5)
  d('#8a7f9e', x - 1, top + 2, 2, 3)
  d('#8a7f9e', x - 1, top + 4, 4)
  d(ink, x + 2, top - 1, 4, 7)
  d('#8a7f9e', x + 3, top, 2, 5)
  d(peach, x + 3, top, 2)
}

function niche({ d, disk }, x, y, has, missing) {
  disk(ink, x, y - 21, 16, 14)
  d(ink, x - 16, y - 21, 33, 21)
  disk(rose, x, y - 21, 15, 13)
  disk('#4a3349', x, y - 20, 14, 13)
  d('#4a3349', x - 15, y - 20, 31, 19)
  d(rose, x - 15, y - 20, 1, 18)
  disk(ink, x, y - 20, 11, 10)
  d(ink, x - 11, y - 20, 23, 17)
  disk('#161b38', x, y - 19, 10, 9)
  d('#161b38', x - 10, y - 19, 21, 16)
  // The stones of the arch, and light on their upper edges.
  for (const [u, v] of [
    [-14, -14],
    [12, -14],
    [-13, -26],
    [11, -26],
    [-1, -34],
  ])
    d(ink, x + u, y + v, 3, 1)
  d(peach, x - 6, y - 34, 11)
  d(ink, x - 18, y - 4, 37, 5)
  d('#6f4a55', x - 17, y - 3, 35, 3)
  d(peach, x - 17, y - 3, 35)
  missing(x, y - 3, '#5a4560', '#0d1228')
}

function pedestal({ d }, x, y, has, missing) {
  d(ink, x - 13, y - 5, 27, 6)
  d('#4d4a68', x - 12, y - 4, 25, 4)
  d('#8a86a6', x - 12, y - 4, 25)
  d(ink, x - 10, y - 19, 21, 15)
  d('#4d4a68', x - 9, y - 18, 19, 14)
  d('#625f80', x - 9, y - 18, 5, 14)
  d('#34314f', x + 7, y - 18, 3, 14)
  // A small round of the thing it is for, cut into its face.
  d('#252541', x - 3, y - 15, 7, 7)
  d('#8a86a6', x - 3, y - 8, 7)
  d(has ? cream : '#6b678a', x - 1, y - 13, 3, 3)
  d(ink, x - 14, y - 23, 29, 5)
  d('#6f6b8c', x - 13, y - 22, 27, 3)
  d(peach, x - 13, y - 22, 27)
  d(ink, x + 5, y - 21, 1, 2)
  missing(x, y - 22, '#4d4a68', '#1a1f3f')
}

const statue = [
  '...KKKK..............KKKK...',
  '..KPPPPKK..........KKPPPPK..',
  '..KSSSSSSK........KSSSSSSK..',
  '..KSSSSSDK........KSSSSSDK..',
  '..KKSSSDK..........KSSSDKK..',
  '...KSSSK............KSSDK...',
  '...KSSDK............KSSDK...',
  '...KSSDK............KSSDK...',
  '...KSSSK..KKKKKKKK..KSSDK...',
  '....KSSDKKPPPPPPSSKKSSDK....',
  '....KSSDKPSSSSSSSSDKSSDK....',
  '....KSSSKPSSSSSSSSDKSSDK....',
  '.....KSSKSSKKSSKKSDKSDK.....',
  '.....KSSDSSSSSSSSSDSSDK.....',
  '......KSSKSSSSSSSDKSDK......',
  '......KSSKDDSSSDDDKSDK......',
  '.......KSSKKKKKKKKSDK.......',
  '.......KSPPSSSSPPSSDK.......',
  '........KSSSSSSSSDDK........',
  '.........KSSSSSSDDK.........',
  '.........KSSKSSSDDK.........',
  '.........KSSKSSSDDK.........',
  '........KSSSKSSSSDDK........',
  '........KSSSSSKSSDDK........',
  '........KSSKSSKSSDDK........',
  '.......KSSSKSSKSSSDDK.......',
  '.......KSSSKSSSSSSDDK.......',
  '.......KSSSSSSSKSSDDK.......',
  '.......KSSSSSSSSSDDDK.......',
  '......KKKKKKKKKKKKKKKK......',
  '.....KPPPPPPPPPPPPPPPPK.....',
  '.....KSSSSSSSDKSSSSSDDK.....',
  '.....KSDDSSSDDKDSSSDDDK.....',
  '.....KKKKKKKKKKKKKKKKKK.....',
]
const slate = { K: ink, P: '#c4a3a8', S: '#6a6787', D: '#45425f' }

// It stands with its arms up, the way she carries things herself. Its palms are worn.
function hands(b, x, y, has, missing) {
  missing(x, y - 34, '#4d4a68', '#1a1f3f')
  plot(b, statue, slate, x - 14, y - 34)
}
