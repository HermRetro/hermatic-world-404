import { floorAt } from '../../trails/atlas.js'
import { ink, violet, rose, peach, cream } from '../../art/brush.js'
import { still } from '../kit/paint/decor.js'
import { hole } from '../kit/parts/squares/hole.js'
import { enter, moods as usual } from '../kit/parts/squares/moods.js'
import { roll } from '../kit/parts/squares/moves.js'
import { square } from '../kit/parts/squares/square.js'
import { cat } from '../kit/parts/creatures/cat.js'

// The first square anybody brings home. A piece of the cabin's wall lies on the road to the west of it, and in the
// wall is a hole of just that size, with a cat behind it that would like to go out. Chased from the west the square
// runs home by itself. Chased from the east it runs into a stump, turns round, and slips past her.
const side = 16
const stump = -420
const door = { x: -152, y: 231 }
const near = 78
const R = Math.round

function flee(it, w) {
  const h = w.hero
  if (!it.steps) {
    const past = it.bounced && h.x > it.x
    it.way = past || h.x < it.x ? 1 : -1
    it.steps = past ? 6 + Math.ceil((h.x - it.x) / side) : 5
    it.bounced = false
  }
  it.steps--
  if (it.way < 0 && it.x - side < stump + 14) {
    // Wood on wood.
    it.steps = 0
    it.bounced = true
    w.noise('knock', it.x, it.y)
    if (!w.reduced) w.puff({ x: it.x - 8, y: it.y - 6, count: 4, colors: ['#9d5456', peach] })
    return enter(it, 'wait', 0.5)
  }
  // From here it can see its place, and nothing else matters to it any more.
  if (it.way > 0 && it.x > door.x - 118) {
    it.trusts = true
    it.steps = 3
  }
  if (!roll(it, w, it.way, 0.078) || !it.steps) {
    it.steps = 0
    enter(it, 'wait', 1.6)
  }
}

const moods = {
  wait(it, w) {
    const h = w.hero
    if (w.quiet > 0.5) return usual.wait(it, w)
    const far = Math.abs(h.x - it.x)
    if (far > near || Math.abs(h.y - it.y) > 60 || !h.vx) return
    if ((it.x - h.x) * h.vx > 0 || far < 24) enter(it, 'flee')
  },
  flee,
  hide: (it) => enter(it, 'wait', 1),
}

const piece = square({ art: 'road-1', roam: 0 })
const boards = {
  ...piece,
  kind: {
    ...piece.kind,
    // A bobbin drags the loose board towards her. Coming out of the
    // cabin she can draw it home, or chase it back from the stump.
    touchedBy:{
      bobbin(it,w,h){
        if(it.mode!=='wait') return 'locked'
        it.way=Math.sign(h.x-it.x)||1
        it.steps=4
        it.bounced=false
        w.noise('knock',it.x,it.y)
        enter(it,'flee')
      },
    },
    start(it, w) {
      Object.assign(it, { steps: 0, bounced: false })
      piece.kind.start(it, w)
    },
  },
  moods,
  x: -300,
  y: 239,
}

// ---- the wall, before and after

// Who looks out of it: nothing but dark for a while, then two eyes, then a paw that feels for the way down.
const looks = {
  layer: 1,
  paint(it, b, w, t) {
    const h = w.hero
    if (w.found.has('home:road-1')) return
    const far = Math.abs(h.x - it.x)
    if (far > 330) return
    const { d } = b
    const [x, y] = [it.x, it.y]
    d('#1b1836', x - 6, y - 14, 12, 13)
    const u = w.reduced ? 1 : t % 7
    if (u > 6.2) return
    const gaze = Math.max(-1, Math.min(1, R((h.x - x) / 40)))
    const shut = !w.reduced && t % 3.1 < 0.14
    // Ears, brow and two eyes.
    d(violet, x - 5, y - 13, 2, 3)
    d(violet, x + 3, y - 13, 2, 3)
    d('#3f3558', x - 5, y - 10, 10, 6)
    for (const at of [x - 4, x + 1]) {
      d(shut ? violet : '#ffdc92', at, y - 8, 3, shut ? 1 : 2)
      if (!shut) d(ink, at + 1 + gaze, y - 8, 1, 2)
    }
    d('#ff9994', x - 1, y - 5)
    if (far > 150 || u < 2.6 || u > 5) return
    const reach = w.reduced ? 5 : 3 + R(2 * Math.sin(t * 5))
    d(ink, x + 1, y - 3, 5, reach + 3)
    d('#81799b', x + 2, y - 3, 3, reach + 1)
    d(cream, x + 2, y - 3 + reach, 3, 2)
  },
}

const wood = still(26, 22, (b) => {
  const { d, disk } = b
  d(ink, 3, 6, 20, 16)
  d('#603950', 4, 7, 18, 15)
  d('#9d5456', 4, 7, 5, 15)
  d('#412c46', 17, 8, 5, 14)
  d('#412c46', 11, 11, 1, 11)
  disk(ink, 13, 6, 10, 4)
  disk('#ad6059', 13, 5, 9, 3)
  disk('#d88872', 13, 5, 6, 2)
  disk('#ad6059', 13, 5, 3, 1)
  d(peach, 5, 3, 7)
  d(ink, 1, 19, 4, 3)
  d(ink, 21, 18, 4, 4)
  d('#603950', 2, 20, 3, 2)
  d('#412c46', 21, 19, 3, 3)
  d(rose, 21, 18, 2)
})
const log = {
  layer: -3,
  paint: (it, { ctx }) => wood(ctx, it.x, it.y + 1),
}

export const flap = [
  { kind: log, id: 'stump', x: stump, y: Math.round(floorAt(stump)), w: 24, h: 20 },
  hole({ art: 'road-1', view: 'room', x: door.x, y: door.y }),
  { kind: looks, id: 'cat-looks', x: door.x, y: door.y, w: side, h: side },
  boards,
  // From the evening on which it has a door of its own it lies by the fire, and is always where she is not.
  cat({
    id: 'cat',
    when: 'home:road-1',
    x: -172,
    y: 239,
    spots: [
      [40, 0],
      [250, 0],
    ],
  }),
]
