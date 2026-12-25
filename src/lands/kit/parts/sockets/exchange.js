import { ink, peach, cream } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { stamp, socketAt } from './looks.js'
import { socket } from './socket.js'

const R = Math.round

const signs = {
  fish: ['.......', '..kkk.k', '.kkkkkk', 'kk.kkkk', '.kkkkkk', '..kkk.k', '.......'],
  moon: ['..kkk..', '.kkk...', 'kkk....', 'kkk....', 'kkk...k', '.kkkkk.', '..kkk..'],
  sun: ['k..k..k', '.k...k.', '..kkk..', 'k.kkk.k', '..kkk..', '.k...k.', 'k..k..k'],
  star: ['...k...', '...k...', 'kkkkkkk', '.kkkkk.', '..kkk..', '.kk.kk.', '.k...k.'],
  bell: ['...k...', '..kkk..', '.kkkkk.', '.kkkkk.', '.kkkkk.', 'kkkkkkk', '...k...'],
  house: ['...k...', '..kkk..', '.kkkkk.', 'kkkkkkk', '.kk.kk.', '.kk.kk.', '.kk.kk.'],
  tree: ['...k...', '..kkk..', '.kkkkk.', '..kkk..', '.kkkkk.', 'kkkkkkk', '...k...'],
  key: ['.......', '.kk....', 'k..k...', 'k..kkkk', 'k..k.kk', '.kk..k.', '.......'],
  wave: ['.......', '.kk....', 'k..k..k', '....kk.', '.kk....', 'k..k..k', '....kk.'],
  mouse: ['.......', '.kk.kk.', '.kkkkk.', '.k.k.k.', '.kkkkk.', '..kkk..', 'kk...kk'],
  boat: ['...k...', '...kk..', '...kkk.', '...k...', 'kkkkkkk', '.kkkkk.', '.......'],
  eye: ['.......', '..kkk..', '.k...k.', 'k..k..k', '.k...k.', '..kkk..', '.......'],
}

const cabinet = (count) => {
  const wide = count * 26 + 14
  return still(wide + 6, 82, (b, W) => {
    const l = 3
    for (const x of [l + 3, l + wide - 9]) {
      b.d(ink, x - 1, 66, 8, 16)
      b.d('#6d3945', x, 66, 6, 15)
      b.d('#9f514b', x, 66, 2, 15)
    }
    b.d(ink, l, 7, wide, 62)
    b.d('#6d3945', l + 1, 8, wide - 2, 60)
    b.d('#9f514b', l + 1, 8, 2, 60)
    b.d('#4b2a3d', l + wide - 4, 9, 3, 59)
    // The panel, with a moulding round it and a shelf for elbows.
    b.d(ink, l + 6, 14, wide - 12, 45)
    b.d('#2a1c33', l + 7, 15, wide - 14, 43)
    for (let x = l + 13; x < l + wide - 10; x += 13) b.d('#372946', x, 15, 1, 43)
    b.d(ink, 0, 58, W, 9)
    b.d('#9f514b', 1, 59, W - 2, 6)
    b.d('#c57351', 1, 59, W - 2, 2)
    b.d(peach, 1, 59, W - 2, 1)
    b.d(ink, 0, 3, W, 7)
    b.d('#9f514b', 1, 4, W - 2, 4)
    b.d(peach, 1, 4, W - 2, 1)
    b.d(ink, W / 2 - 9, 0, 18, 4)
    b.d('#c57351', W / 2 - 8, 1, 16, 3)
    b.d(peach, W / 2 - 8, 1, 16, 1)
    for (const x of [l + 4, l + wide - 6]) b.d(cream, x, 61, 1, 1)
  })
}

const boards = {
  layer: -2,
  start(it) {
    it.art ??= cabinet(it.count)
  },
  paint: (it, b) => it.art(b.ctx, it.x, it.y),
}

const line = {
  w: 16,
  h: 60,
  mouth: [0, 0],
  paint(it, b, w) {
    const x = R(it.x)
    const y = R(it.y)
    // A card says where the line goes, a drop above it whether anyone is there.
    b.d(ink, x - 6, y - 21, 13, 12)
    b.d('#fff3bb', x - 5, y - 20, 11, 10)
    b.d('#ffcc87', x - 5, y - 11, 11, 1)
    const sign = signs[it.label]
    if (sign) stamp(b, sign, { k: '#3a2540' }, x - 3, y - 19)
    b.d(ink, x - 4, y + 9, 9, 5)
    b.d(it.warm > 0.5 ? '#ffba55' : '#4b2a3d', x - 3, y + 10, 7, 3)
    if (it.warm > 0.5) b.d(cream, x - 1, y + 10, 3, 2)
    socketAt(b, it, w)
  },
}

/**
 * An old telephone exchange: a cabinet with one socket a line, each under a card with a picture.
 *
 * `lines` is a list of sockets from left to right: `{ label, gives, takes, sets, to, id, … }`.
 * Labels: fish, moon, sun, star, bell, house, tree, key, wave, mouse, boat, eye.
 * Lines lie 26 px apart, so she joins two of them standing in front, or one of them to any
 * socket within 144 px. Give every exchange its own `id`. `era` and `page` are for all of it.
 * @param {{ id?: string, lines: any[], era?: string, page?: any }} options
 */
export function exchange({ id = 'exchange', lines, era, page }) {
  const count = lines.length
  return [
    { kind: boards, id, count, era, page, w: count * 26 + 14, h: 78 },
    ...lines.map((one, n) => ({
      ...socket({ on: id, dx: (n - (count - 1) / 2) * 26, dy: -41, era, page, ...one }),
      look: line,
      mouth: line.mouth,
      w: 6,
      h: 1,
      reach: 24,
    })),
  ]
}
