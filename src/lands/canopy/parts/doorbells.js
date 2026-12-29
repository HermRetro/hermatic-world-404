import { ink, peach, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { rope, spring } from '../../kit/parts/movers/machinery.js'
import { size } from '../../kit/tiles.js'
import { windowsOf } from '../look/houses.js'

// Seven dark houses, and under each floor beam a bell cord with a wooden spoon. Who is rung at gets up and
// makes light, who is rung at twice goes back to bed. `land.kept.bells` remembers who is up, by the letters
// of the houses, in the order they were woken.
const R = Math.round
// The cord hangs so far from the middle of the door.
const out = 22

// So long it takes from the bell to the match, and from the seventh light to what the street makes of it.
const gettingUp = 0.6
const waiting = 1.8
// Back to bed one after the other. Those who were called in their turn stay up a while longer.
const pace = 0.5
const longer = 1.5

const judge = (land) => land.things.find((it) => it.kind === street)
const isUp = (it, w) => w.on(it.land, 'homes') || it.land.kept.bells.includes(it.letter)

const bell = {
  layer: 1,
  reach: 8,
  touchedBy: { bobbin:true, key:true },
  toolPoint: (it)=>({x:it.x,y:it.y-4}),
  start(it, w) {
    it.door = it.homeX - it.side * out
    it.bright = isUp(it, w) ? 1 : 0
    it.since = -9
    it.swing = it.pull = it.ding = 0
  },
  prompt: (it, w) => (w.on(it.land, 'homes') || judge(it.land).ends !== null ? null : 'Pull'),
  use(it, w) {
    const { kept } = it.land
    it.pullV = 170
    it.swingV = 50
    it.dingV = 60
    it.since = w.time
    w.call('bell', it.x, it.sill - 30, it, 170)
    kept.bells = kept.bells.includes(it.letter)
      ? kept.bells.replace(it.letter, '')
      : kept.bells + it.letter
    // Nobody lies awake any longer from last time.
    for (const other of it.land.things) if (other.kind === bell) other.late = false
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    if (Math.abs(h.x - it.x) < 10 && h.y > it.y - 8 && h.y - 40 < it.y) it.swingV = h.vx * 0.1
    spring(it, 'pull', 0, dt, 190, 9)
    spring(it, 'swing', 0, dt, 18, 1.1)
    spring(it, 'ding', 0, dt, 120, 2.2)
    // With a hand on the match nobody is fast.
    if (w.time - it.since < gettingUp) return
    const up = judge(it.land).abed?.includes(it.letter) ? 0 : Number(isUp(it, w))
    if (up !== it.up && it.up !== undefined)
      w.noise(up ? 'light' : 'sigh', it.door, it.sill - 22, { volume: 0.6, size: 1.2 })
    it.up = up
    it.bright += Math.max(-dt * 5, Math.min(dt * 5, up - it.bright))
  },
  light: (it) => (it.bright > 0.5 ? { x: it.door, y: it.sill - 22, radius: 60 } : null),
  paint(it, b, w) {
    lit(it, b, w)
    ringing(it, b, w)
    const u = w.reduced ? 0 : it.swing
    const top = it.sill + 8
    const end = R(it.y - 12 + it.pull)
    const parts = Math.max(1, R((end - top) / 18))
    for (let n = 0; n < parts; n++) {
      const [a, z] = [n / parts, (n + 1) / parts]
      rope(b, R(it.x + u * a * a), top + (end - top) * a, top + (end - top) * z, 7)
    }
    // A short piece of the missing ladder remains on the pull. One
    // binding for each length of rope, in the same wood as the rungs.
    const [height,wide,,wood,rim]=it.ladder
    const l=R((wide-4)/2)
    for(let i=0;i<height;i++) {
      const y=R(top + (i+0.5)*(end-top)/height)
      const x=R(it.x+u*((i+0.5)/height)**2)
      b.d(ink,x-l-1,y-1,2*l+3,4)
      b.d(it.bright>0.5?cream:rim,x-l,y,2*l+1,1)
      b.d(wood,x-l,y+1,2*l+1,1)
    }
    spoon(b, R(it.x + u), end)
  },
}

// The small bell beside the door, on a bent iron.
function ringing(it, b, w) {
  const [x, y] = [it.door + (it.x < it.door ? -14 : 14), it.sill - 34]
  const u = w.reduced ? 0 : R(Math.max(-2, Math.min(2, it.ding)))
  b.d(ink, x - 1, y - 4, 3, 4)
  b.d('#928a9c', x, y - 4, 1, 3)
  b.d(ink, x - 4 + u, y, 9, 8)
  b.d('#b5633f', x - 3 + u, y + 1, 7, 6)
  b.d('#efa855', x - 2 + u, y + 1, 4, 5)
  b.d(cream, x - 2 + u, y + 1, 1, 3)
  b.d(ink, x - 1 - u, y + 7, 3, 3)
}

function spoon(b, x, y) {
  b.d(ink, x - 2, y - 2, 5, 8)
  b.d('#a45658', x - 1, y - 1, 3, 6)
  b.d('#d48a59', x - 1, y - 1, 1, 6)
  b.disk(ink, x, y + 9, 4, 5)
  b.disk('#a45658', x, y + 9, 3, 4)
  b.disk('#d48a59', x - 1, y + 8, 2, 3)
  b.d(peach, x - 2, y + 6, 1, 3)
}

function lit(it, b, w) {
  const { door: x, sill } = it
  // Under the door of whoever was called in their turn it does not get quite dark.
  if (it.late && it.bright < 0.4) {
    b.d('#c57351', x - 7, sill - 2, 14, 1)
    b.d(peach, x - 5, sill - 2, 7, 1)
  }
  if (it.bright < 0.15) return
  const full = it.bright > 0.7
  for (const [n, u] of windowsOf(it.wide).entries()) {
    const [l, t] = [R(x + u) - 5, sill - 31]
    b.d(full ? '#ffbe74' : '#c57351', l, t, 10, 13)
    if (!full) continue
    b.d(cream, l + 1, t + 1, 3, 5)
    b.d(peach, l + 6, t + 1, 3, 5)
    someone(it, b, w, l, t, n)
    b.d('#9f514b', l + 5, t, 1, 13)
    b.d('#9f514b', l, t + 7, 10, 1)
    emit(b.ctx, x + u, sill - 24, 34, '#ffbe74', 0.7)
  }
  if (full) b.d(peach, x - 7, sill - 2, 14, 1)
}

// A head goes by behind the panes now and then. Once all of them are home there is one more at every table.
function someone(it, b, w, l, t, n) {
  const home = w.on(it.land, 'homes')
  const u = w.reduced ? 0.5 : (w.time * 0.09 + it.letter.charCodeAt(0) * 0.37 + n * 0.21) % 1
  const heads = home ? [3 + 2 * Math.sin(u * 6.3), 8] : u < 0.4 ? [R((u / 0.4) * 14) - 2] : []
  for (const [i, at] of heads.entries()) {
    const c = Math.max(1, Math.min(8, R(at)))
    b.d('#6d3945', l + c - 1, t + 6 + i, 3, 3)
    b.d('#6d3945', l + Math.max(0, c - 2), t + 9 + i, Math.min(5, 10 - Math.max(0, c - 2)), 4 - i)
  }
}

/** One bell; `letter` is its house, whose floor lies at `sill` and is `wide` across. Its cord hangs beside the door. */
export const doorbell = ({ letter, wide, sill, ladder, side = 1 }) => ({
  kind: bell,
  id: 'bell-' + letter,
  era: 'now',
  letter,
  ladder,
  wide,
  sill,
  free: true,
  w: 12,
  h: 16,
  // As high as her hand, however high the house.
  dx: side * out,
  dy: -14,
  side,
})

// ---- the whole street ----

const street = {
  always: true,
  start(it) {
    it.full = null
    it.ends = null
    it.abed = null
  },
  step(it, w, dt) {
    const { kept } = it.land
    if (w.on(it.land, 'homes')) return
    if (it.ends !== null) return dream(it, w, dt)
    if (kept.bells.length < it.order.length) return void (it.full = null)
    it.full = (it.full ?? 0) + dt
    if (it.full < waiting) return
    it.full = null
    if (kept.bells === it.order) return home(it, w)
    it.ends = 0
    it.abed = ''
    it.right = [...kept.bells].findIndex((letter, n) => letter !== it.order[n])
  },
}

// Not in their turn: everybody goes back to bed, in the order they got up.
function dream(it, w, dt) {
  const { kept } = it.land
  it.ends += dt
  const gone = [...kept.bells].filter((_, n) => it.ends > n * pace + (n < it.right ? longer : 0))
  it.abed = gone.join('')
  if (gone.length < kept.bells.length) return
  if (it.ends < kept.bells.length * pace + longer + 0.4) return
  for (const other of it.land.things)
    if (other.kind === bell) other.late = kept.bells.indexOf(other.letter) < it.right
  kept.bells = ''
  it.ends = it.abed = null
  w.save()
}

function home(it, w) {
  const last = it.land.things.find((one) => one.kind === bell && one.letter === it.order.at(-1))
  done(w, it, { x: last.door, y: last.sill - 20, sets: 'homes' })
  w.noise('porcelain', last.door, last.sill - 20)
  w.noise('giggle', last.door, last.sill - 24)
}

/** What the seven bells are for: `order` is who has to be woken first, second … */
export const doorbells = (order) => ({
  kind: street,
  id: 'doorbells',
  era: 'now',
  free: true,
  order,
  w: size,
  h: size,
})
