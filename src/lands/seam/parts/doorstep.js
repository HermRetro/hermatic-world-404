import { emit } from '../../../lighting/lights.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { act } from '../../stance.js'
import { ink, paper, plaster, wood } from '../look/tones.js'
import { signs } from '../texts.js'
import { wet } from './line.js'
import { isWet, onSide } from './sides.js'

// The front door of the plaster library, and beside it a bell pull two pixels wide. Who opens is the cat: under
// water she is a catfish, lives in the doorway for as long as it lasts, and does not think it is funny.
const R = Math.round
const S = Math.sin
const door = { wide: 16, high: 27 }
const aMinute = 60

const leaf = still(door.wide, door.high, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d(wood.shade, 1, 1, w - 2, h - 1)
  d(wood.face, 2, 2, w - 5, h - 2)
  for (const v of [4, 15]) {
    d(wood.dark, 4, v, w - 9, 8)
    d(wood.light, 4, v + 7, w - 9)
  }
  d(wood.gold, w - 5, 14, 2, 2)
})
const room = still(door.wide, door.high, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#ffcc87', 1, 1, w - 2, h - 1)
  d('#fff3bb', 3, 3, w - 6, 6)
  d('#d98a5e', 1, h - 8, w - 2, 8)
})

/** A catfish from the front: whiskers, two ears that have become fins, and an opinion. */
function face({ d, disk, line }, x, y, look, mood, t) {
  const breath = t ? R(0.8 * S(t * 1.3)) : 0
  disk(ink, x, y - 8 + breath, 9, 8)
  disk('#e8cf98', x, y - 8 + breath, 8, 7)
  disk('#fff3bb', x - 1, y - 6 + breath, 5, 4)
  for (const way of [-1, 1]) {
    for (let n = 0; n < 5; n++)
      d(n === 4 ? ink : '#c9a26b', x + way * (5 + (n >> 1)) - 1, y - 14 - n + breath, 3, 1)
    const wave = t ? R(2 * S(t * 1.1 + way)) : 0
    line(ink, x + way * 5, y - 4 + breath, x + way * 13, y - 1 + wave)
    line('#c9a26b', x + way * 5, y - 6 + breath, x + way * 14, y - 7 + wave)
    // Lids half down: she is waiting for somebody to put this right.
    const u = x + way * 4 - 1
    d(ink, u - 1, y - 11 + breath, 5, 4)
    d('#8fd6c4', u, y - 10 + breath, 3, 2)
    d(ink, u + 1 + look, y - 10 + breath, 1, 2)
    if (mood === 'sulks') d('#c9a26b', u - 1, y - 11 + breath, 5, 2)
  }
  d(ink, x - 3, y - 3 + breath, 7)
  if (mood === 'sulks') for (const way of [-3, 3]) d(ink, x + way, y - 2 + breath)
}

const kind = {
  always: true,
  layer: 0,
  start(it) {
    it.pulled = 0
    it.open = 0
    it.sat = 0
    it.land.state.bell = 0
  },
  step(it, w, dt) {
    const { state } = it.land
    const cat = state.cat
    const under = !!cat && isWet(w, cat.homeX, cat.homeY - 4)
    const near = Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 420
    if (under && !state.catfish) w.noise('bubble', it.x, it.y - 10, { soft: true })
    if (!under && state.catfish) state.catBack = true
    state.catfish = under
    state.bell = Math.max(0, state.bell - dt)
    it.pulled = Math.max(0, it.pulled - dt * 3)
    it.sat = under && near ? it.sat + dt : 0
    const goal = under || state.bell > 0 ? 1 : 0
    it.open += Math.max(-2 * dt, Math.min(2 * dt, goal - it.open))
  },
  // Right at the wall the bell is meant, and one step on the pebble that lies there.
  first: () => 40,
  prompt: () => 'Ring',
  use(it, w, h) {
    it.pulled = 1
    it.land.state.bell = aMinute
    act(h, 'tilt')
    w.call('bell', it.x, it.y - 20, it, 400, { sound: 'bell' })
    ring(w, it.land, it.x - 14, it.y - 22, { to: 30 })
    return 'operate'
  },
  light: (it, w) => (it.open > 0.4 ? { x: it.x - 14, y: it.y - 12, radius: 40 } : null),
  paint(it, b, w, time) {
    const t = w.reduced ? 0 : time
    onSide(b, it, wet, [it.x - 40, it.x + 12], () => {
      const { ctx, d } = b
      const [x, y] = [R(it.x) - 14, R(it.y)]
      const { bell, catfish } = it.land.state
      d(plaster[0], x - 10, y - door.high - 2, 20, 1)
      if (it.open > 0.1) {
        room(ctx, x, y)
        emit(ctx, x, y - 12, 46, 0xffcc87, 0.7 * it.open)
        // Somebody rang, so one looks out: to the left, to the right, and for as long as is polite.
        const looks = bell > 0 ? [-1, 0, 1, 0][Math.floor(t * 0.5) % 4] : Math.sign(w.hero.x - x)
        if (catfish || bell > 0) face(b, x, y - 1, looks, bell > 0 ? 'looks' : 'sulks', t)
        else d('#2a1c3e', x - 3, y - 14, 5, 13)
      }
      // The leaf goes inwards, so of an open door only its edge is left.
      const wide = R(door.wide * (1 - it.open))
      if (wide > 1) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(x - door.wide / 2, y - door.high, wide, door.high)
        ctx.clip()
        leaf(ctx, x, y)
        ctx.restore()
      }
      plate(b, x, y - door.high - 4)
      const down = R(it.pulled * 5)
      d(ink, x + 13, y - 27, 4, 3)
      d(wood.gold, x + 14, y - 26, 2, 9 + down)
      d(ink, x + 13, y - 17 + down, 4, 5)
      d(wood.rim, x + 14, y - 16 + down, 2, 3)
    })
  },
}

// The upper and the lower half of the word do not quite meet.
function plate(b, x, y) {
  const { ctx, d } = b
  d(ink, x - 17, y - 9, 34, 10)
  d(paper.face, x - 16, y - 8, 32, 8)
  for (const [top, high, off] of [
    [y - 8, 4, 0],
    [y - 4, 4, 2],
  ]) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 16, top, 32, high)
    ctx.clip()
    write(b, signs.plasterDoor, x + off, y - 6, { font: 'small', color: ink, align: 'center' })
    ctx.restore()
  }
}

/** Its square is the one beside the house where she stands to ring. */
export const doorstep = (options) => ({
  kind,
  id: 'doorstep',
  page: wet,
  w: 12,
  h: 30,
  reach: 3,
  free: true,
  ...options,
})
