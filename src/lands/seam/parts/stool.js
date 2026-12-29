import { ink } from '../../../art/brush.js'
import { shiftX, shiftY } from '../../kit/body.js'
import { size } from '../../kit/tiles.js'
import { crossing } from './crossing.js'
import { leadTo, wet } from './line.js'
import { drawFish } from './shoal.js'
import { middleOf, swim } from './swim.js'

// Etta's footstool. In the sea it is a turtle, and stronger than she is: it swims level, the way she was looking,
// against any river. She can hold on to its shell, and it can be tied to the line.
const R = Math.round
const pace = 48
// Towing it makes one square a second.
const towing = 16
const thread = 2 * size
// So much higher or lower than her feet it may swim and still come to her hand and be tied.
const reach = 60
const glancing = 2
const pondering = 1.4

const stoolPaint = ({ d }, w, h) => {
  // A cushion with a fringe and a button, on four short legs.
  d(ink, 0, 0, w, h - 3)
  d('#4d6a5c', 1, 1, w - 2, h - 5)
  d('#7f9c79', 2, 1, w - 5)
  d('#7f9c79', 1, 2, 2, 2)
  d('#33504c', 1, h - 5, w - 2)
  d('#d6a066', 7, 2, 2, 2)
  for (let u = 1; u < w - 1; u += 2) d('#d6a066', u, h - 4, 1, 2)
  for (const u of [1, w - 4]) {
    d(ink, u, h - 4, 3, 4)
    d('#a8714f', u + 1, h - 3, 1, 3)
  }
}

// It swims two hand's breadths over the ground, or as high as it came in.
const height = 34
function levelOf(it, w) {
  for (let v = 0; v < height; v++)
    if (w.plane.filled(R(it.x), it.y + v, it.y + v + 1, false, wet)) return it.y + v - height
  return it.y
}

const upon = (it, h) => Math.abs(h.x - it.x) < it.w / 2 + 26 && Math.abs(h.y - 17 - middleOf(it)) < 40
/** The turtle that is close enough to the line at `y` to be tied to it. */
export const turtleAt = (w, land, y) =>
  w.awake.find(
    (one) =>
      one.kind.tows &&
      one.fish &&
      !one.tied &&
      one.x - land.state.line < 3.5 * size &&
      Math.abs(one.y - y) < reach,
  )

export function hitch(it, w) {
  it.tied = true
  it.wait = 0
  it.called = false
  w.noise('thread', it.x, it.y)
  w.call('snap', it.x, it.y, it, 120)
  return 'operate'
}

// A whistle at the surface calls it back. It comes level, as it went out,
// so she still has to choose which height to launch it from.
function answer(it, w, h) {
  it.called = true
  it.to = 0
  it.dir = Math.sign(h.x - it.x) || it.dir
  it.wait = w.time
  it.climbed = 0
  return 'operate'
}

function manage(it, w) {
  const h = w.hero
  // Whoever stands at the line with the thread in her hand is worth a look.
  if (it.tied || h.hold?.kind !== 'pull') return false
  const { line } = it.land.state
  return it.x - line < 12 * size && Math.abs(it.y - h.y) < reach
}

// Behind a pebble it goes down again to the height it likes, and from the ground up to it.
function level(it, w, dt) {
  const far = it.level - it.y
  if (Math.abs(far) >= 1) swim(w, it, 0, Math.sign(far) * 20, dt)
}

// What it may do about a pebble in its way: rise by a hand's breadth.
function onward(it, w, speed, dt) {
  const { x, y } = it
  if (!swim(w, it, it.dir * speed, 0, dt).x) {
    level(it, w, dt)
    return true
  }
  if (!swim(w, it, 0, -40, dt).y && it.climbed < 5) {
    it.climbed += y - it.y
    it.x = x
    return true
  }
  return false
}

function tow(it, w, dt) {
  const { land } = it
  const { state } = land
  const slack = it.x - it.w / 2 - thread - state.line
  const { x } = it
  it.dir = 1
  const free = onward(it, w, slack > 0 ? towing : pace, dt)
  const goal = R(it.x - it.w / 2 - thread)
  if (goal > state.line && !leadTo(w, land, goal)) {
    // Somebody stands where the line has to go. It pulls until they have made room.
    it.x = x
    it.strain += dt
  } else if (free) it.strain = 0
  if (free && it.strain < 6) return
  it.tied = false
  it.strain = 0
  it.wait = w.time + 3
  w.noise('snap', it.x, it.y)
}

function paddle(it, w, dt) {
  if (it.tied) return tow(it, w, dt)
  if (it.called && Math.abs(it.x - w.hero.x) < 16) {
    it.called = false
    it.wait = w.time + glancing
    it.to = w.hero.dir
  }
  if (manage(it, w)) {
    it.called = false
    // It comes close and waits there. If the line goes on over it, that is all right with it as well.
    it.dir = -1
    if (it.x > it.land.state.line + 24) swim(w, it, -pace, 0, dt)
    it.wait = w.time + 1.5
    it.to = 1
    return
  }
  if (w.time < it.wait) return level(it, w, dt)
  if (it.to) {
    it.dir = it.to
    it.to = 0
  }
  // The river is a nuisance to it, no more.
  const river = w.awake.find((one) => one.kind.strong?.(one, w, it.x, middleOf(it)))
  if (onward(it, w, river ? pace - 16 * it.dir : pace, dt)) return
  // It thinks about what is in its way, and turns round.
  it.called = false
  it.to = -it.dir
  it.climbed = 0
  it.wait = w.time + pondering
}

/** What E would do if she had her hands free. */
export function beside(w, h, not) {
  const { hold } = h
  h.hold = null
  const found = w.target(h)
  h.hold = hold
  return found && found.it !== not ? found : null
}

function cling(it, w, h, input, dt) {
  const again = input.use && w.ticks > it.pressed + 1
  const other = beside(w, h, it)
  it.offer = other?.label ?? 'Let go'
  if (!it.fish || input.jump || again || input.drop) {
    h.hold = null
    h.swimming = it.fish
    if (again && other) w.operate(other.it)
    return
  }
  const [x, y] = [it.x - it.dir * 15 - h.x, it.y + 9 - h.y]
  const step = (n, most) => Math.max(-most * dt, Math.min(most * dt, n))
  h.dir = it.dir
  h.vx = step(x, 150) / dt
  h.vy = 0
  h.ground = null
  const went = shiftX(w, h, step(x, 150))
  shiftY(w, h, step(y, 90))
  // It does not notice that she is caught on something.
  if (!went && Math.abs(it.x - h.x) > 34) h.hold = null
}

const turtle = {
  size: [16, 10],
  begin(it, w) {
    it.wait = w.time + glancing
    it.level = levelOf(it, w)
    it.to = it.dir || 1
    it.dir = -it.to
    it.tied = it.called = false
    it.strain = it.climbed = 0
  },
  swim: paddle,
  paint(it, b, w, t, x, y) {
    const frame = w.reduced || (it.wait > w.time && !it.tied) ? 0 : Math.floor(t * 3)
    if (it.tied) {
      // The thread of the line, from the last stitch to its tail.
      const { line } = it.land.state
      const slack = Math.max(0, R((thread + it.w / 2 - (x - line)) / 6))
      for (let u = line; u < x - 9; u += 2) {
        const part = (u - line) / Math.max(1, x - 9 - line)
        b.d('#fff3bb', u, y - 6 + R(slack * 4 * part * (1 - part)), 2, 1)
      }
    }
    drawFish(b.ctx, 'turtle', x, y + 3, it.dir ?? 1, frame)
    if (it.called || it.tied) {
      b.d(ink, x - 3, y - 10, 6, 4)
      b.d('#ffcc87', x - 2, y - 9, 4, 2)
    }
  },
}

export function stool(options) {
  const made = crossing({
    id: 'stool',
    name: 'stool',
    w: 16,
    h: 10,
    paint: stoolPaint,
    solid: true,
    fish: turtle,
    ...options,
  })
  const plain = made.kind
  made.kind = {
    ...plain,
    tows: true,
    touchedBy: {
      ...plain.touchedBy,
      flag: answer,
      bobbin: (it, w, h, tool) => it.fish ? hitch(it, w) : plain.touchedBy.bobbin(it, w, h, tool),
    },
    acceptsTool(it, w, tool) {
      if (!it.fish) return tool !== 'flag' && plain.acceptsTool(it, w)
      if (it.tied || w.on(it.land, 'night')) return false
      if (tool === 'flag') return true
      return tool === 'bobbin' && Math.abs(w.hero.x - it.land.state.line) < 2 * size &&
        turtleAt(w, it.land, w.hero.y) === it
    },
    prompt: (it, w) =>
      it.fish
        ? w.hero.swimming && !w.carried && upon(it, w.hero)
          ? 'Hold on'
          : null
        : plain.prompt(it, w),
    use(it, w, h) {
      if (!it.fish) return plain.use(it, w, h)
      it.pressed = w.ticks
      it.offer = 'Let go'
      h.hold = {
        kind: 'turtle',
        stance: 'glide',
        prompt: () => it.offer,
        step: (her, input, dt) => cling(it, w, her, input, dt),
      }
      return 'operate'
    },
  }
  return made
}
