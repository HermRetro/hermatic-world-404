import { drawn } from '../../kit/parts/loads/gnome.js'

// The chair below: a kitchen chair that nobody could get out again, with its face to the bark. Where the back of a
// head has leaned against the wood it is pale.
const rows = [
  '..........KKK.',
  '.........KPRK.',
  '.......KKKKRK.',
  '.......KYYKRK.',
  '.......KRRKRK.',
  '.......KKKKRK.',
  '.......KYYKRK.',
  '.......KRRKRK.',
  '.KKKKKKKKKKPK.',
  'KPPPPPPPPPPPKK',
  'KEEEEEEEEERRRK',
  'KKKKKKKKKKKKKK',
  '.KRK......KRK.',
  '.KRK......KRK.',
  '.KMKKKKKKKKRK.',
  '.KMMMMMMMRRRK.',
  '.KMKKKKKKKKRK.',
  '.KMK......KRK.',
  '.KMK......KMK.',
  '.KKK......KKK.',
]
const chair = drawn(rows)
const kind = {
  layer: -1,
  paint(it, b) {
    b.ctx.save()
    b.ctx.translate(Math.round(it.x) - 7, Math.round(it.y) - 20)
    chair(b)
    b.ctx.restore()
  },
}
export const nook = (options) => ({ kind, w: 14, h: 20, ...options })
