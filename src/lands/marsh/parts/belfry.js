import { ink } from '../../../art/brush.js'
import { rope } from '../../kit/parts/movers/machinery.js'
import { giveTongue, hang } from './bell.js'
import { clearAway } from './sight.js'
import { edgeOf, middleOf } from './spot.js'

// The crank of the belfry lets a hook down through the hatch and up again; beside it hangs the rope of the bell,
// once there is one.
const R = Math.round
const [down, up, home] = [74, 46, 110]
const over = 9

const bellOf = (it) => (it.bell ??= it.land.things.find((one) => one.name === 'bell'))

function measure(it) {
  it.hookX = middleOf(it.land, 150)
  it.beam = edgeOf(it.land, 19) + over
  it.top = edgeOf(it.land, 24) - 44
  it.lowest = edgeOf(it.land, 31)
}

function turn(it, w, h, input, dt) {
  const keys = input.holdUse || input.left || input.right
  it.idle = keys ? 0 : it.idle + dt
  if (!w.footing(h) || input.jump || input.drop || it.idle > 0.25) return void (h.hold = null)
  if (!keys) return
  h.dir = it.x < h.x ? -1 : 1
  wind(it,w,dt)
  if (it.tip===it.top) h.hold=null
  else h.hold.turn=(it.tip-it.top)/26
}

function wind(it,w,dt) {
  const bell = bellOf(it)
  const before = it.tip
  // Loaded it goes slowly, and the crank wants to run back.
  it.tip += it.way * (it.way > 0 ? down : bell.caught ? up : home) * dt
  if (Math.floor(before / 7) !== Math.floor(it.tip / 7)) w.noise('ratchet', it.x, it.y - 20)
  const crown = bell.y - bell.h
  const under = Math.abs(bell.x - it.hookX) < 20 && !bell.hung
  if (it.way > 0 && under && it.tip >= crown && it.tip < crown + 24) {
    it.way = -1
    hang(bell, w, it.tip + bell.h)
    w.call('clank', it.hookX, it.tip, it, 200)
  } else if (it.way > 0 && it.tip >= it.lowest) {
    // It has come down to the end of its rope and caught nothing but weed.
    it.way = -1
    it.weed = true
    w.noise('clank', it.hookX, it.tip)
  }
  if (it.tip > it.top) return
  it.tip = it.top
  it.wound = false
  if (bell.caught) {
    hang(bell, w, null)
    w.call('clank', it.x, it.y - 20, it, 200)
    w.shake = 0.15
  } else it.way = 1
}

const crank = {
  layer: 1,
  // One turn of the key buys one down-and-up stroke. It can still
  // bring up only weeds if the bell has drifted past.
  touchedBy:{key(it,w) {
    it.wound=true
    if (it.tip<=it.top) it.way=1
    it.weed=false
    return 'operate'
  }},
  acceptsTool: (it,w)=> !it.wound && !bellOf(it)?.hung && w.hero.hold?.kind!=='crank',
  both: true,
  always: true,
  start(it) {
    measure(it)
    it.tip = it.top
    it.way = 1
    it.idle = 0
    it.wound=false
    it.weed = false
    it.bell = null
  },
  prompt: (it) => (it.wound || bellOf(it)?.hung ? null : 'Turn'),
  use(it, w, h) {
    it.idle = 0
    h.vx = 0
    if (it.tip <= it.top) it.way = 1
    h.hold = {
      kind: 'crank',
      stance: 'crank',
      turn: (it.tip - it.top) / 26,
      step: (her, input, dt) => turn(it, w, her, input, dt),
    }
    return 'operate'
  },
  step(it, w, dt) {
    const bell = bellOf(it)
    if (!bell) return
    if (it.wound) wind(it,w,dt)
    if (bell.caught) {
      hang(bell, w, it.tip + bell.h)
      if (it.way < 0 && w.ticks % 9 === 0 && bell.y > edgeOf(it.land, 24) - 6)
        w.puff({
          x: bell.x,
          y: bell.y,
          vy: 20,
          spread: 16,
          wide: 38,
          count: 3,
          gravity: 300,
          colors: ['#a9cfc4', '#3a6a70'],
        })
      return
    }
    // Let go with nothing on the hook, it winds itself up again.
    if (!it.wound && w.hero.hold?.kind !== 'crank' && it.tip > it.top) {
      it.way = -1
      it.tip = Math.max(it.top, it.tip - home * dt)
    }
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    const angle = (it.tip - it.top) / 26
    // A post with a drum on it, and the rope over the beam to the hook.
    b.d(ink, x - 5, y - 24, 10, 24)
    b.d('#4a4450', x - 4, y - 24, 8, 23)
    b.d('#978677', x - 4, y - 24, 2, 23)
    rope(b, x, it.beam, y - 26, -it.tip)
    b.d('#452b3e', it.hookX, it.beam - 1, x - it.hookX, 2)
    b.d('#d48a59', it.hookX, it.beam - 1, x - it.hookX, 1)
    for (const u of [it.hookX, x]) {
      b.disk(ink, u, it.beam, 5)
      b.disk('#c57351', u, it.beam, 4)
      b.disk('#694459', u, it.beam, 2)
    }
    b.disk(ink, x, y - 26, 9)
    b.disk('#6d3945', x, y - 26, 8)
    b.disk('#c9744c', x, y - 27, 6)
    b.disk(ink, x, y - 26, 2)
    const [u, v] = [12 * Math.cos(angle), 12 * Math.sin(angle)]
    b.line(ink, x - 1, y - 27, x + u - 1, y - 27 + v, 4)
    b.line('#ffcc87', x, y - 26, x + u, y - 26 + v, 2)
    b.d(ink, x + u - 2, y - 28 + v, 5, 5)
    b.d('#fff3bb', x + u - 1, y - 27 + v, 3, 3)
    hook(it, b)
  },
}

function hook(it, b) {
  const [x, y] = [it.hookX, R(it.tip)]
  rope(b, x, it.beam + 3, y - 8, it.tip)
  b.d(ink, x - 3, y - 9, 7, 4)
  b.d('#978677', x - 2, y - 8, 5, 2)
  for (const grow of [1, 0])
    for (const [u, v, long, high] of [
      [0, -6, 2, 5],
      [0, -1, 2, 3],
      [-4, 1, 5, 2],
      [-5, -2, 2, 4],
    ])
      b.d(grow ? ink : '#c9b48c', x + u - grow, y + v - grow, long + 2 * grow, high + 2 * grow)
  if (it.weed) {
    b.d('#44634f', x - 3, y + 3, 1, 7)
    b.d('#6f8a5e', x - 1, y + 3, 1, 11)
    b.d('#44634f', x + 1, y + 2, 1, 5)
  }
}

const isClapper = (load) => load?.what === 'clapper' || load?.name === 'clapper'

const pull = {
  layer: 1,
  touchedBy: {bobbin:true, key:true},
  acceptsTool: (it,w)=>!isClapper(w.carried),
  always: true,
  reach: 12,
  start(it) {
    it.bell = null
    it.pulled = -9
    measure(it)
  },
  prompt(it, _w) {
    const bell = bellOf(it)
    return bell?.hung ? (bell.tongue ? 'Ring' : 'Pull') : null
  },
  wants(it, w, load) {
    const bell = bellOf(it)
    if (!bell?.hung) return null
    return !bell.tongue && isClapper(load) ? 'Hang' : pull.prompt(it, w)
  },
  use(it, w, h) {
    const bell = bellOf(it)
    it.pulled = bell.swung = w.time
    if (!bell.tongue && isClapper(w.carried)) {
      const tongue = w.carried
      w.carried = null
      h.carry = false
      w.remove(tongue)
      giveTongue(bell, w)
    }
    if (!bell.tongue) {
      // A bell without a tongue says what a boot says when it comes off.
      w.call('thud', bell.x, bell.y, it, 160, { sound: 'muffled' })
      return 'operate'
    }
    w.call('bell', bell.x, bell.y - 10, bell, 260, { sound: 'great-bell' })
    clearAway(it.land, w, bell.x)
    return 'operate'
  },
  paint(it, b, w) {
    const bell = bellOf(it)
    if (!bell?.hung) return
    const [x, y] = [R(it.x), R(it.y)]
    const drop = w.time - it.pulled < 0.35 ? 7 : 0
    b.d('#452b3e', x, it.beam + 1, it.hookX - x, 2)
    b.d('#d48a59', x, it.beam + 1, it.hookX - x, 1)
    b.disk(ink, x, it.beam + 2, 4)
    b.disk('#c57351', x, it.beam + 2, 3)
    rope(b, x, it.beam + 4, y - 24 + drop, 3)
    // Where hands hold it, it is wound with something red.
    b.d(ink, x - 2, y - 44 + drop, 5, 14)
    b.d('#9f514b', x - 1, y - 43 + drop, 3, 12)
    b.d('#c57351', x - 1, y - 43 + drop, 1, 12)
    b.d(ink, x - 3, y - 25 + drop, 7, 6)
    b.d('#c9b48c', x - 2, y - 24 + drop, 5, 4)
  },
}

/** Hold E: the hook goes down through the hatch, and up with whatever it has caught. */
export const hookCrank = (options) => ({ kind: crank, id: 'crank', w: 24, h: 40, ...options })
/** Pulls the bell once it hangs. With the clapper on her head she hangs that into it first. */
export const bellRope = (options) => ({ kind: pull, id: 'bell-rope', w: 14, h: 44, ...options })
