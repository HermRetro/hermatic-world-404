import { ink } from '../../../art/brush.js'
import { person } from '../../kit/parts/folk/person.js'
import { done } from '../../kit/parts/finds/done.js'
import { go, leftOf, below, hookOf, lineOf, wide } from '../line.js'

// The Inspector. He goes to the cord that was pulled, not to whoever pulled it, and when he has looked at it
// the country goes on. So a stop is as long as his way. He likes the dark: he comes back along the train with
// the Tunnel, writes his report at his desk and flies out to meet it again. It never carries him farther than
// the Sleeping Car, and beyond that there is no train as far as he knows.
const size = 16
const fast = 180
/** Nobody can say that he did not look closely. */
const least = 5
const report = 8
/** Between colleagues one polishes one's glasses first. */
const polishes = 10
const farthest = 270
const desk = { col: 23, floor: 28, seat: 16 }
const corridor = 34
/** The first carriage he does not believe in. */
const beyond = 7

export const owlOf = (land) => (land.state.owl ??= land.things.find((it) => it.name === 'inspector'))
/** Whether he sleeps at his desk, so that no stop ends by itself. */
export const asleep = (land) => !!owlOf(land)?.naps

const xAt = (land, col) => land.left + col * size + size / 2
const floorAt = (land, row) => land.top + row * size
const highOf = (land, col) => floorAt(land, col < 32 ? desk.floor : corridor)

/** The middle of the Tunnel, or null while it is below the train. */
function darkness(land) {
  const hook = hookOf(land, 't')
  return below(land, hook) ? null : leftOf(land, hook) + wide / 2
}

// Along the corridor, and up or down only where he is going.
function fly(it, x, y, dt) {
  const { land } = it
  const dx = x - it.x
  const upstairs = Math.abs(dx) < 130 && it.y <= floorAt(land, desk.floor)
  const over = Math.abs(dx) < 56 || upstairs ? y : floorAt(land, corridor) - 8
  const [u, v] = [fast * dt, 130 * dt]
  it.x += Math.max(-u, Math.min(u, dx))
  it.y += Math.max(-v, Math.min(v, over - it.y))
  if (Math.abs(dx) > 1) it.dir = Math.sign(dx)
  it.flies = Math.abs(x - it.x) > 0.5 || Math.abs(y - it.y) > 0.5
  return !it.flies
}

/** Beside the cord, and a step farther off when she still stands there, so that he is not hidden behind her. */
function besides(it, w) {
  const side = it.side || -1
  const [x, y] = [xAt(it.land, it.goal.col) + side * 15, highOf(it.land, it.goal.col)]
  const taken = Math.abs(w.hero.x - x) < 26 && Math.abs(w.hero.y - y) < 40
  return taken ? x + side * 26 : x
}

const turnTo = (it, task) => {
  it.task = task
  it.spent = 0
}

/** Says something only to somebody who can hear it. */
function remark(it, w, text) {
  const h = w.hero
  if (Math.abs(h.x - it.x) < 330 && Math.abs(h.y - it.y) < 200) w.say(text, it)
}

const tasks = {
  desk(it, w, dt) {
    const there = fly(it, xAt(it.land, desk.col), floorAt(it.land, desk.floor), dt)
    if (!there) it.spent = 0
    else it.dir = 1
    it.naps = there && !!w.on(it.land, 'nap')
    // Until somebody has pulled the cord he keeps an eye on the barrier.
    if (it.spent > report && !it.naps && w.on(it.land, 'barrier')) turnTo(it, 'out')
  },
  out(it, w, dt) {
    const { land } = it
    const dark = darkness(land)
    const last = xAt(land, farthest)
    const comes = dark !== null && dark > xAt(land, desk.col) + 60 ? Math.min(last, dark) : last
    fly(it, comes, floorAt(land, corridor) - 2, dt)
    if (dark !== null && Math.abs(dark - it.x) < 12) turnTo(it, 'dark')
  },
  // In the middle of the dark, wherever that is.
  dark(it) {
    const { land } = it
    const dark = darkness(land)
    if (dark === null || dark < xAt(land, desk.col + 4)) return turnTo(it, 'desk')
    it.flies = lineOf(land).speed > 0
    it.x = dark
    it.y = floorAt(land, corridor) - (it.flies ? 8 : 0)
    it.dir = -1
  },
  cord(it, w, dt) {
    const { land, goal } = it
    if (land.state.stop !== goal) return turnTo(it, it.before)
    const x = besides(it, w)
    if (!it.near && !fly(it, x, highOf(land, goal.col), dt)) return void (it.spent = 0)
    it.near = true
    it.dir = -(it.side || -1)
    const waited = w.time - goal.at
    const first = !w.on(land, 'inspected')
    const slow = !first && w.on(land, 'colleague') ? polishes : 0
    if (!it.asked && it.spent > 0.9 && (!first || waited > 3.6)) {
      it.asked = true
      const { pulled, distant, cord, polishing } = it.lines
      remark(it, w, first ? pulled : slow ? polishing : it.way > 1600 ? distant : cord)
    }
    if (it.spent < (first ? 4 : 1.8 + slow) || waited < least) return
    w.set(land, 'inspected', true, true)
    w.call('bell', it.x, it.y - 30, it, 200)
    go(land)
    turnTo(it, it.before)
  },
}

function called(it, w) {
  const { stop } = it.land.state
  if (!stop || stop === it.known || it.naps) return
  it.known = stop
  if (stop.carriage >= beyond) return remark(it, w, it.lines.doubtful)
  it.before = it.task === 'cord' ? it.before : it.task
  it.goal = stop
  it.side = Math.sign(it.x - xAt(it.land, stop.col))
  it.way = Math.abs(it.x - xAt(it.land, stop.col))
  it.near = it.asked = false
  turnTo(it, 'cord')
}

function wing(b, x, y, side, lift) {
  const { line } = b
  for (const [n, long] of [23, 21, 17, 12].entries()) {
    const [u, v] = [x + side * (6 + long), y + 3 + n * 5 - Math.round(lift * (1 - n * 0.16))]
    line(ink, x + side * 6, y + n * 3, u, v, 6)
    line(n % 2 ? '#a8664e' : '#c78258', x + side * 6, y + n * 3, u - side, v, 4)
    b.d('#f3bd6b', u - side * 2, v + 1, 2, 2)
  }
}

/** `lines` are his words from `texts.js`; `says` and the rest as for any person. */
export function inspector({ id, lines, ...more }) {
  const one = person({ id, ...more, look: 'inspector', lines, act: 'work', job: 'writes' })
  const base = one.kind
  const kind = {
    ...base,
    always: true,
    layer: 0,
    start(it, w) {
      it.homeX = xAt(it.land, desk.col)
      it.homeY = floorAt(it.land, desk.floor)
      it.x = it.homeX
      it.y = it.homeY
      base.start(it, w)
      Object.assign(it, { task: 'desk', before: 'desk', spent: 0, known: null, goal: null })
      Object.assign(it, { naps: false, flies: false, near: false, asked: false, side: -1, way: 0 })
    },
    step(it, w, dt) {
      it.spent += dt
      const napped = it.naps
      const flying = it.flies
      // Check the occupied desk before clearing last frame's pose. The bell
      // waits to be heard if the light goes out during a stop.
      called(it, w)
      it.naps = false
      tasks[it.task](it, w, dt)
      if (!flying && it.flies) w.noise('wings', it.x, it.y - 24, { volume: 0.45 })
      if (napped && !it.naps) w.noise('owl', it.x, it.y - 24, { volume: 0.5 })
      if (napped && !it.naps) remark(it, w, it.lines.awake)
      // Once he is off his chair the barrier is nobody's business.
      if (it.task === 'cord' && Math.abs(it.x - xAt(it.land, desk.col)) > 40) unbar(it, w)
      const sits = it.task === 'desk' && !it.flies
      it.seat = sits ? desk.seat : undefined
      it.act = it.naps ? 'doze' : 'work'
      it.job = sits ? 'writes' : 'reads'
      it.works = sits || it.near
      // Where he is, there he belongs; the rest of him is like everybody.
      it.homeX = it.x
      it.homeY = it.y
      const { dir } = it
      base.step(it, w, dt)
      it.dir = dir
    },
    // Nothing but somebody taking the light away wakes him.
    use(it, w) {
      if (!it.naps) return base.use(it, w)
      w.say(it.lines.asleep, it, { murmur: true })
      return 'talk'
    },
    paint(it, b, w, t) {
      const lift = it.flies ? (w.reduced ? 6 : Math.round(13 * Math.sin(t * 15))) : null
      const y = it.y
      if (lift !== null) {
        if (!w.reduced) it = Object.create(it, { y: { value: y - Math.round(lift / 6) } })
        for (const side of [-1, 1]) wing(b, Math.round(it.x), it.y - 24, side, lift)
      }
      base.paint(it, b, w, t)
    },
  }
  return { ...one, kind, free: true }
}

function unbar(it, w) {
  const bar = it.land.things.find((one) => one.name === 'barrier')
  if (bar && !w.on(it.land, 'barrier')) done(w, bar, { sets: 'barrier' })
}
