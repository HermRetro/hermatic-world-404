import { marker } from '../../../interiors/trail.js'
import { at } from '../../kit/place.js'
import { entrust } from '../../kit/parts/loads/load.js'
import { done } from '../../kit/parts/finds/done.js'
import { unfold } from '../fold.js'
import { seat } from '../parts/bench-art.js'
import { homeOf } from '../parts/bench.js'
import { coatAnd, liesThere, sitInIt, worn } from '../parts/coat.js'
import { pot } from '../parts/coat-guest.js'
import { hooks } from '../parts/hooks.js'
import { call, newcomer, onHerWay } from '../parts/newcomer.js'
import { toRoad } from '../parts/snail.js'
import { nearestOn, roadOf } from '../parts/snail-road.js'
import { stove } from '../parts/stove.js'
import { listen } from '../walk.js'
import { isRight, righted, unrighted } from './as-it-was.js'
import { thing } from '../parts/find.js'

// The last hill. Everything is wrong, and five things have to be as they were the first time. When she thinks
// they are, she carves the number into the stone, and somebody comes who can tell. And the coat: whoever sits
// down in it is somebody else's sixth hill.
const size = 16
const R = Math.round

// ---- the stone

/** She carves the I into the blank stone. */
export function carve(land, w, it) {
  if (onHerWay(land)) return 'locked'
  land.state.carved = true
  w.noise('scrape', it.x, it.y - 18, { volume: 1.2 })
  w.call('knock', it.x, it.y - 18, it, 300)
  w.puff({
    x: it.x,
    y: it.y - 20,
    vy: -20,
    spread: 30,
    wide: 4,
    count: 9,
    gravity: 260,
    colors: ['#b3c4c0', '#7b91a0'],
  })
  call(land, w, { late: liesThere(land) })
  return 'operate'
}

/** She has seen that something is not as it was, and gone home. It was the first time for nobody. */
function back(land, w) {
  land.state.carved = false
  // What she drank she has not drunk, or one mistake in the west would cost another way to the stove.
  if (thing(land, 'newcomer').sat && isRight(land, 'cup')) thing(land, 'cup').full = 3
  const stone = land.things.find((one) => one.of === 'milestone' && one.stretch === 0)
  w.call('thud', stone.x, stone.y - 16, stone, 260)
}

function arrived(land, w) {
  land.state.carved = false
  land.state.swell = 1
  // Turned up again, that hill is as wrong as it was.
  land.kept.right = 0
  unfold(land, w)
}

const somebody = newcomer({
  right: (land, name) => isRight(land, name),
  taken: (land, w) => worn(land, w),
  back,
  arrived,
})

// ---- the things that are not as they were

/** The snail wears the cup across the crest. */
function hang(land, w) {
  const cup = thing(land, 'cup')
  cup.hat = false
  entrust(w, cup, thing(land, 'snail'))
  cup.slipX = cup.slipY = 0
}

function setOut(land, w) {
  land.kept.right = 0
  const snail = thing(land, 'snail')
  if (land.kept.hill !== 8 || w.carried === snail) return
  toRoad(w, snail, nearestOn(roadOf(land), 150 * size, 21 * size, 4 * size) ?? snail.s)
}

/** Whether the cup stands full on the left end of the bench, where it stood. */
function watchCup(land, w) {
  const [cup, bench] = [thing(land, 'cup'), thing(land, 'bench')]
  // Brought along on her head from another hill and full, it is the cup of this one.
  if (w.carried === cup && cup.full === 3) cup.dressed = 8
  const there = cup.dressed === 8 && cup.under === bench && Math.abs(cup.x - bench.x + size) < 7
  const right = there && cup.full === 3 && w.carried !== cup && isRight(land, 'bench')
  if (right) righted(land, w, 'cup', cup)
  else if (!cup.hidden && !onHerWay(land)) unrighted(land, w, 'cup')
}

/** Two dents in the grass, where something has stood for long. */
const dents = {
  id: 'dents',
  era: 'now',
  w: 48,
  h: 6,
  kind: {
    layer: -3,
    paint(it, b) {
      const { land } = it
      if (!land.kept.hill || Math.abs(thing(land, 'bench').x - homeOf(land)) < 6) return
      const [x, y] = [R(homeOf(land)), R(it.y)]
      for (const u of [-22, 12]) {
        b.d('#11172f', x + u, y - 1, 10, 4)
        b.d('#22294a', x + u + 1, y + 2, 8, 2)
        b.d('#7b91a0', x + u - 2, y - 2, 2, 2)
        b.d('#7b91a0', x + u + 10, y - 2, 2, 2)
      }
    },
  },
}

/** What stays when two have sat there: a second cup, for good. */
const second = {
  id: 'second-cup',
  w: 12,
  h: 9,
  kind: {
    always: true,
    layer: 0,
    paint(it, b, w) {
      const { land } = it
      if (!w.on(land, 'coat')) return
      const bench = thing(land, 'bench')
      if (bench.mode === 'lies') return
      const [x, y] = [R(bench.x) + 19, R(bench.y) - seat]
      b.d('#11172f', x - 5, y - 8, 10, 8)
      b.d('#fff3e4', x - 4, y - 8, 8, 7)
      b.d('#d9cfd0', x + 2, y - 7, 2, 6)
      b.d('#4f79b8', x - 4, y - 5, 8, 1)
      b.d('#11172f', x - 8, y - 6, 4, 4)
    },
    // Riding, she is not told what E would do. Here somebody waits for it.
    near(it, b, w, t) {
      const guest = thing(it.land, 'newcomer')
      if (guest.poured) pot(thing(it.land, 'bench'), b, guest.since)
      if (worn(it.land, w) && thirsty(it.land)) marker(b, w.hero.x, w.hero.y - 58, t, true)
    },
  },
}

const thirsty = (land) => {
  const guest = thing(land, 'newcomer')
  return guest.phase === 'sits' && !!guest.stays && !guest.poured && guest.since > 0.6
}

/** She in the coat fills both cups. Nobody says anything. */
function pour(land, w) {
  const cup = thing(land, 'cup')
  const guest = thing(land, 'newcomer')
  w.noise('pour', cup.x, cup.y - 12)
  cup.full = 3
  if (!thirsty(land)) return
  guest.poured = true
  guest.since = 0
}

function atTea(land, w) {
  const guest = thing(land, 'newcomer')
  if (!guest.stays) return
  // She does not wait for ever, and whoever takes the coat off is only somebody on a bench.
  if (guest.poured && guest.since > 4.2) {
    guest.stays = guest.poured = false
    done(w, thing(land, 'second-cup'), { sets: 'coat' })
  } else if (!guest.poured && (guest.since > 25 || !worn(land, w))) guest.stays = false
}

function sitDown(land, w, bench) {
  sitInIt(w, bench, { pours: () => pour(land, w), thirsty: () => thirsty(land) })
  return 'operate'
}

export const things = [
  coatAnd,
  at(137, 27, stove),
  at(145, 24, hooks),
  at(140, 19, dents),
  at(141, 19, second),
  somebody,
]

export const fresh = { walk: '' }

export function step(land, w) {
  const { state, kept } = land
  listen(land, w)
  if (state.eighth !== undefined && state.eighth !== kept.hill) setOut(land, w)
  state.eighth = kept.hill
  if (thing(land, 'cup').hat) hang(land, w)
  if (kept.hill === 8) watchCup(land, w)
  const bench = thing(land, 'bench')
  bench.sits = liesThere(land) ? () => sitDown(land, w, bench) : null
  atTea(land, w)
}
