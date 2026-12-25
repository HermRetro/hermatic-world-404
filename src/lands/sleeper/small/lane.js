import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import * as life from '../../kit/parts/creatures/index.js'
import { label } from '../../kit/parts/notes/label.js'
import { prompts } from '../../words.js'
import { only } from '../parts/only.js'
import { prints, signs } from '../texts.js'
import { answers, put, vane, vent } from './pieces.js'

// Upper Lane and the Dining Car, inside and on top.
const R = Math.round

const hen = [
  '......KK....',
  '.....KrrK...',
  '....KCCCK...',
  'KK..KCKCoo..',
  'KCK.KCCCK...',
  'KCCKCCCCK...',
  '.KCCCCCCK...',
  '.KCCCCCCK...',
  '..KKKKKK....',
]

const kettle = put(174, 34, {
  id: 'two-cups',
  dx: 0,
  dy: -22,
  reach: 24,
  layer: 1,
  word: prompts.take,
  w: 24,
  h: 8,
  lasts: 2.2,
  does: (it, w) => void w.noise('sip', it.x, it.y - 4),
  lives: answers(1.2, (it, w) => w.noise('porcelain', it.x, it.y - 4, { soft: true })),
  paint({ d }, x, y, u, it, t) {
    // The one she has emptied is full again before it is back on the table.
    const up = u ? R(8 * Math.sin(Math.min(1, u * 1.4) * Math.PI)) : 0
    if (up) {
      const v = x - 9 + (it.times % 2) * 15
      d(ink, v - 1, y - 8 - up, 9, 7)
      d(cream, v, y - 7 - up, 7, 5)
    }
    for (const [n, v] of [-6, 9].entries())
      d('#c9a0a8', x + v + R(Math.sin(t * 2 + n)), y - 13 - R((t * 6 + n * 3) % 5), 1, 3)
  },
})
const reed = put(185, 34, {
  id: 'harmonium-keys',
  dx: 0,
  word: prompts.press,
  reach: 18,
  w: 40,
  h: 30,
  lasts: 1.1,
  busy: 0.3,
  does(it, w, h) {
    it.key = Math.max(0, Math.min(5, Math.floor((h.x - it.x + 21) / 7)))
    w.play(it, it.key, { name: 'organ', sound: 'organ', over: 46 })
  },
  paint({ d }, x, y, u, it) {
    if (!u || u > 0.6) return
    d('#ffcc87', x - 17 + it.key * 6, y - 21, 3, 5)
    d(ink, x - 17 + it.key * 6, y - 17, 3, 1)
  },
})
const butt = put(170, 34, {
  id: 'rain-butt',
  dx: 3,
  dy: -30,
  reach: 32,
  word: prompts.tap,
  layer: 1,
  w: 24,
  h: 8,
  lasts: 2.6,
  does: (it, w) => void w.noise('plop', it.x, it.y),
  lives: answers(1, (it, w) => w.noise('frog', it.x, it.y - 2)),
  paint({ d, disk }, right, y, u) {
    if (!u) return
    // One touches it from the right: from the left hangs what the fire is for.
    const x = right - 8
    const wide = R(9 * Math.min(1, u * 3))
    if (u < 0.5) d('#c9dcf0', x - wide, y - 1, wide * 2, 1)
    if (u < 0.3 || u > 0.9) return
    // Two eyes and a hat of duckweed.
    disk(ink, x, y - 2, 6, 3)
    disk('#5d8a5e', x, y - 2, 5, 2)
    for (const v of [-4, 2]) {
      d(ink, x + v - 1, y - 7, 4, 4)
      d('#dca440', x + v, y - 6, 2, 2)
    }
    d('#a9c48a', x - 3, y - 5, 5, 1)
  },
})
const cabbage = put(166, 33, {
  id: 'cabbage',
  dx: 0,
  reach: 26,
  word: prompts.poke,
  layer: 1,
  w: 26,
  h: 18,
  lasts: 1.6,
  does(it, w) {
    w.noise('rustle', it.x, it.y - 6)
    w.puff({ x: it.x, y: it.y - 14, vy: -16, count: 4, colors: ['#c9e0b8', '#a9c48a'] })
  },
  lives: answers(0.6, (it, w) => w.noise('hiccup', it.x, it.y - 8, { soft: true })),
  paint({ d }, x, y, u) {
    if (!u) return
    // A leaf goes up, and under it is another leaf.
    const up = R(9 * Math.sin(u * Math.PI))
    d(ink, x - 7, y - 16 - up, 14, 4)
    d('#7fb06a', x - 6, y - 15 - up, 12, 2)
    d('#c9e0b8', x - 6, y - 15 - up, 12, 1)
  },
})

export const lane = [
  kettle,
  reed,
  butt,
  cabbage,
  at(195, 33, life.hedgehog({ range: 24 })),
  at(190, 24, life.moths({ goal: 'lamp' })),
  vane(179, 17, hen),
  at(180, 16, life.pigeon({ range: 24, dye: { h: '#e8dcf0', H: '#c9a0a8' } })),
  put(184, 17, {
    id: 'chimney-top',
    dx: 0,
    dy: 4,
    reach: 30,
    word: prompts.blow,
    w: 26,
    h: 20,
    lasts: 2.8,
    does: (it, w) => void w.noise('puff', it.x, it.y - 10),
    paint({ ctx, disk }, x, y, u) {
      if (!u) return
      // Rings, one through the other.
      const before = ctx.globalAlpha
      for (let n = 0; n < 3; n++) {
        const k = u * 1.5 - n * 0.22
        if (k <= 0 || k > 1) continue
        ctx.globalAlpha = before * 0.7 * (1 - k)
        const r = 4 + R(9 * k)
        for (let i = 0; i < 18; i++) {
          const a = (i * Math.PI) / 9
          disk(
            '#e8dcf0',
            x + R(26 * k + r * Math.cos(a)),
            y - 12 - R(62 * k) + R(r * 0.5 * Math.sin(a)),
            1,
          )
        }
      }
      ctx.globalAlpha = before
    },
  }),
]

// ---- The Dining Car

const glasses = put(212, 34, {
  id: 'glasses',
  dy: -31,
  reach: 34,
  word: prompts.tap,
  layer: 1,
  w: 40,
  h: 10,
  lasts: 1.2,
  busy: 0.3,
  does(it, w, h) {
    it.which = h.x < it.x ? 0 : 1
    w.play(it, (it.which ? 3 : 0) + (it.times % 3), { name: 'glass', sound: 'glass-tap', over: 18 })
  },
  paint({ d }, x, y, u, it) {
    if (!u || u > 0.7) return
    const v = x + (it.which ? 9 : -15) + R(Math.sin(u * 60))
    d('#ffffff', v, y - 9, 6, 1)
    d('#c9dcf0', v, y - 5, 6, 1)
  },
})
// The napkin has been folded into something, and unfolds into something else.
const napkin = put(224, 34, {
  id: 'napkin',
  dy: -31,
  reach: 34,
  layer: 1,
  word: prompts.touch,
  w: 24,
  h: 12,
  lasts: 1.4,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 6),
  paint({ d }, x, y, u, it) {
    const lift = u ? R(6 * Math.sin(u * Math.PI)) : 0
    const v = y - lift
    const rows = [
      // A swan, a boat, a hat, a hare.
      ['..KK......', '.KCoK.....', '..KCK.....', '..KCK.KKK.', '..KCCKCCK.', '..KCCCCCK.', '...KKKKK..'],
      ['....K.....', '...KCK....', '..KCCCK...', '.KCCCCCK..', 'KKKKKKKKKK', 'KCCCCCCCCK', '.KKKKKKKK.'],
      ['...KKKK...', '..KCCCCK..', '..KCCCCK..', '..KCCCCK..', '..KrrrrK..', 'KKCCCCCCKK', 'KKKKKKKKKK'],
      ['.KK...KK..', '.KCK.KCK..', '..KCKCK...', '..KCCCK...', '.KCKCKCK..', '.KCCoCCK..', '..KKKKK...'],
    ][(it.times ?? 0) % 4]
    for (const [j, row] of rows.entries())
      for (let i = 0; i < row.length; i++)
        if (row[i] !== '.')
          d({ K: ink, C: cream, o: '#ed965b', r: '#c75b55' }[row[i]], x - 5 + i, v - 7 + j, 1, 1)
  },
})
// Somebody reads out the stops of another train. Only while there is a carrier in the air.
const radio = put(230, 34, {
  id: 'dining-radio',
  dx: 6,
  dy: -34,
  reach: 38,
  layer: 1,
  when: 'deadair/carrier',
  word: prompts.listen,
  w: 24,
  h: 16,
  lasts: 5,
  busy: 0.6,
  does(it, w) {
    w.noise('tuning', it.x, it.y - 8)
    w.beside = { text: prints.radio[(it.times - 1) % prints.radio.length], until: w.time + 4.5 }
    return 'operate'
  },
  paint(b, x, y, u) {
    const { d, disk } = b
    d(ink, x - 12, y - 16, 25, 16)
    d('#7c4650', x - 11, y - 15, 23, 14)
    d('#d4825f', x - 11, y - 15, 23, 1)
    disk(ink, x - 4, y - 7, 5)
    for (let n = 0; n < 4; n++) d('#c9a0a8', x - 8, y - 10 + n * 2, 8, 1)
    d(u ? '#ffdf85' : '#a5643c', x + 4, y - 12, 6, 4)
    disk('#ffcc87', x + 7, y - 4, 2)
    if (u) emit(b.ctx, x + 7, y - 10, 30, 0xffdf85, 0.8)
  },
})
// On the wall beside the counter hangs what there is to eat.
const card = (text, when) =>
  at(229, 33, only(label({ text, look: 'card', up: 56, dx: -4, when, free: true, era: 'now' })))

export const dining = [
  glasses,
  napkin,
  radio,
  card(prints.menu, '!arrival'),
  card(prints.menuAfter, 'arrival'),
  // What was chalked up on the last evening, where the drawings hang today.
  at(214, 33, label({ text: signs.arrivalBoard, look: 'card', up: 56, free: true, era: 'then' })),
  at(222, 33, life.mouse({ nest: 60, range: 70 })),
  at(212, 24, life.moths({ goal: 'lamp' })),
  vent(212, 18, 'spoon'),
  put(222, 18, {
    id: 'kitchen-cowl',
    word: prompts.look,
    w: 28,
    h: 26,
    lasts: 3,
    does(it, w) {
      w.noise('steam', it.x, it.y - 20, { soft: true })
      w.puff({
        x: it.x,
        y: it.y - 26,
        vy: -30,
        spread: 16,
        count: 9,
        life: 1.6,
        colors: ['#e8dce0', '#c9a0a8', peach],
      })
    },
    lives: answers(1.6, (it, w) => w.noise('spoon', it.x, it.y, { soft: true })),
    paint({ d, line }, x, y, u) {
      d(ink, x - 7, y - 16, 14, 16)
      d('#a85c50', x - 6, y - 15, 12, 15)
      d('#d4825f', x - 6, y - 15, 2, 15)
      const lift = u ? R(5 * Math.abs(Math.sin(u * 14)) * (1 - u)) : 0
      line(ink, x - 12, y - 18 - lift, x, y - 25 - lift, 4)
      line(ink, x + 12, y - 18 - lift, x, y - 25 - lift, 4)
      d('#ffcc87', x - 9, y - 19 - lift, 18, 2)
    },
  }),
  at(225, 17, life.pigeon({ range: 40 })),
]
