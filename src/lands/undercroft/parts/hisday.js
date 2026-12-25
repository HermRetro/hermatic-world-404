import { ink } from '../../../art/brush.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { eighth, tunes } from '../../kit/tunes.js'
import { iron, wood } from '../furniture/piece.js'

// What the postman does besides talking. He goes his round, knocks and waits a moment, whistles on the way, sits
// down when she sits down, and has somewhere else to be once somebody has laid a place for him.

const R = Math.round
/** How long his whole round takes, in seconds of her presence. */
export const roundLasts = 180

const arm = 3
const company = 1.2

const kind = {
  always: true,
  start(it) {
    it.pointed = it.sat = it.whistled = 0
    it.stop = null
    it.note = -1
  },
  step(it, w, dt) {
    it.pim ??= it.land.things.find((one) => one.name === 'pim')
    const { pim } = it
    const h = w.hero
    // Down the stairs of the hall he hears that somebody has sat down in his place.
    const { left, top, right, bottom } = it.inn
    const inn = h.x > left && h.x < right && h.y > top && h.y < bottom
    const invited = inn && w.on(null, 'sent:pim')
    if (!!w.on(it.land, 'pim-invited') !== invited) w.set(it.land, 'pim-invited', invited)
    if (pim.away) return
    pointing(it, w, dt)
    sitting(it, w, dt)
    if (pim.spot?.name !== it.stop) arrived(it, w)
    if (pim.walking || pim.climbing) whistling(it, w, dt)
    else it.note = -1
    // Somebody who walks along with him is worth taking time for.
    const along = Math.abs(h.x - pim.x) < 90 && Math.abs(h.y - pim.y) < 60 && Math.abs(h.vx) > 8
    pim.route.pace = along ? 24 : 34
    pim.followed = along && (pim.walking || pim.climbing)
  },
  paint(it, { d }) {
    // The box he sits on when he sits. He turns it over for that.
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 8, y - 9, 17, 9)
    d(wood[1], x - 7, y - 8, 15, 7)
    d(wood[3], x - 7, y - 8, 15)
    d(wood[0], x - 7, y - 4, 15)
    d(iron[3], x - 6, y - 7)
    d(iron[3], x + 6, y - 7)
  },
}

function pointing(it, w, dt) {
  if (!w.on(it.land, 'pim-points')) return
  it.pointed += dt
  if (it.pointed > arm) {
    it.pointed = 0
    return w.set(it.land, 'pim-points', false)
  }
  const { pim } = it
  pim.dir = -1
  pim.spot = { ...pim.spot, act: 'point', up: 0 }
}

// Only from the table he comes over to the stove: nobody leaves a round for that.
function sitting(it, w, dt) {
  const h = w.hero
  const near = Math.abs(h.x - it.x - 72) < 60 && Math.abs(h.y - it.y) < 24 && h.sit > 0.6
  it.sat = near ? Math.min(company + 2, it.sat + dt) : Math.max(0, it.sat - dt * 2)
  const sits = w.on(it.land, 'pim-sits')
  const room = Math.abs(it.pim.y - it.y) < 20 && it.pim.x > it.x - 140
  if (!sits && it.sat > company && room) w.set(it.land, 'pim-sits', true)
  if (sits && !it.sat) w.set(it.land, 'pim-sits', false)
}

// One knock at a door that is a neighbour's, and then a step back.
function arrived(it, w) {
  const { pim } = it
  it.stop = pim.spot?.name
  const door = it.land.things.find((one) => one.number && one.number === it.stop)
  if (!door || Math.abs(pim.x - door.x) > 40) return
  door.hit = w.time
  w.noise('knock', door.x, door.y - 20)
  ring(w, it.land, door.x, door.y - 24, { from: 4, to: 30, lasts: 0.5 })
}

// The errand, which breaks off before its last note until somebody has written to him.
function whistling(it, w, dt) {
  it.whistled += dt
  const all = w.on(null, 'sent:pim')
  const beat = Math.floor(it.whistled / eighth) % 40
  if (beat === it.note) return
  it.note = beat
  const step = errand[beat]
  if (step === undefined || (!all && beat === last)) return
  w.noise('whistle', it.pim.x, it.pim.y - 34, { pitch: step, soft: true })
}
/** @type {Record<number, number>} */
const errand = tunes.errand.notes
const last = Math.max(...Object.keys(errand).map(Number))

/** His box beside the rack, and everything about him that is more than talk. `inn` is the room of the long table. */
export const hisDay = (options) => ({ kind, w: 18, h: 10, era: 'now', ...options })
