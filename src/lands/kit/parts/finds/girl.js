import { tones } from '../../paint/oldpage.js'
import { pose } from '../creatures/art.js'
import { mention } from '../notes/shared.js'
import { described } from '../../../words.js'

// She was here before, on the old page, with a handheld of her own. She is drawn the way people were drawn
// then: the four tones, a round head, a dress like a bell. Light hair in a bow, so nobody takes one for the
// other.
const [dark, dim, pale, light] = tones
const R = Math.round

const rows = [
  '....KKK.KKK.....',
  '...KDDDKDDDK....',
  '....KKDDDKK.....',
  '...KWWWWWWWK....',
  '..KWWWWWWWWWK...',
  '..KWWWWWWWWWWK..',
  '..KWWWMMMMMWWK..',
  '..KWWMMMMMMMK...',
  '.KWWWMMMMMMMK...',
  '.KWWWMMMMMMMK...',
  '.KWWKKMMMMMK....',
  '.KWWK.KKKKK.....',
  '..KK.KWWWWK.....',
  '....KDDDDDDK....',
  '....KDDDDDDK....',
  '....KDDDDDDK....',
  '...KDDDDDDDDK...',
  '...KDDDDDDDDK...',
  '..KDDDDDDDDDDK..',
  '..KWDWDWDWDWDK..',
  '..KKKKKKKKKKKK..',
]
const legs = [
  '....KMK..KMK....',
  '....KMK..KMK....',
  '....KWK..KWK....',
  '....KKKK.KKKK...',
  '....KDDDKKDDDK..',
  '....KKKKKKKKKK..',
]
const colors = { K: dark, D: dim, M: pale, W: light }
const standing = pose([...rows, ...legs], { colors })
const seated = pose(rows, { colors })

// Lowers the handheld, looks, waves, and takes it up again: when each of these is over, in seconds.
const looks = 0.9
const waves = 2.7
const over = 3.4
const glance = 1.1

const girl = {
  layer: 1,
  start(it, w) {
    it.met = w.kept(it)
    it.since = null
    it.dir = it.face
  },
  step(it, w) {
    mention(it, w, it.met ? it.says : described.girl)
    if (!w.gear.tools.handheld.sees(it.x, it.y - 14)) {
      // Put away too soon: next time she looks up again from the beginning.
      it.since = null
      it.dir = it.face
      return
    }
    it.since ??= w.time
    const age = w.time - it.since
    const long = it.met && !it.waving ? glance : over
    it.dir = age > 0.3 && age < long ? Math.sign(w.hero.x - it.x) || it.face : it.face
    it.waving = !!it.waving && age < over
    if (it.met || age < looks) return
    it.met = it.waving = true
    w.keep(it)
    if (it.sets) w.set(it.land, it.sets, true, true)
    w.noise('girl-bell', it.x, it.y - 24)
    w.event ??= 'found'
  },
  paint(it, b, w, t) {
    const now = w.reduced ? 0 : t
    const age = it.since === null ? Infinity : w.time - it.since
    const { ctx } = b
    ctx.save()
    ctx.translate(R(it.x), R(it.y))
    ctx.scale(it.dir, 1)
    figure(it, b, mood(it, age), now)
    ctx.restore()
  },
}

function mood(it, age) {
  if (it.waving && age > looks && age < waves) return 'wave'
  if (age < (it.waving || !it.met ? over : glance) && age > 0.3) return 'look'
  return 'busy'
}

function figure(it, b, mood, t) {
  const { d } = b
  const low = it.sits ? 6 : 0
  if (it.sits) {
    // Over the edge, one foot swinging.
    const swing = R(1.4 * Math.sin(t * 2))
    for (const [x, u] of [
      [2, 0],
      [6, swing],
    ]) {
      d(dark, x - 1, -1, 4, 6)
      d(pale, x, -1, 2, 5)
      d(dark, x - 1 + u, 4, 6, 4)
      d(dim, x + u, 5, 4, 2)
    }
    seated(b, 0, 0, 1)
  } else standing(b, 0, 0, 1)
  const top = -27 + low
  // Down on what she does, or straight at whoever is there.
  const gaze = mood === 'busy' ? 1 : 0
  const blink = t % 3.7 > 3.55
  for (const x of [0, 3]) d(dark, x, top + 8 + gaze + (blink ? 1 : 0), 1, blink ? 1 : 2)
  if (mood === 'wave') d(dark, 1, top + 11, 2)
  arms(it, b, top + 14, mood, t)
}

function arm({ line, d }, x0, y0, x1, y1) {
  line(dark, x0 - 1, y0 - 1, x1 - 1, y1 - 1, 4)
  line(dim, x0, y0, x1, y1, 2)
  d(light, x1, y1, 2, 2)
}

function handheld({ d }, x, y) {
  d(dark, x, y - 4, 6, 8)
  d(pale, x + 1, y - 3, 4, 6)
  d(light, x + 1, y - 3, 4, 3)
}

function arms(it, b, y, mood, t) {
  if (mood === 'busy') return busy[it.does](b, y, t, it)
  // Lowered, in the hand that does not wave.
  handheld(b, -7, y + 8)
  arm(b, -2, y, -4, y + 6)
  if (mood === 'wave') {
    const far = t ? R(2.4 * Math.sin(t * 9)) : 0
    arm(b, 3, y, 7, y - 4)
    arm(b, 7, y - 4, 8 + far, y - 12)
  } else arm(b, 3, y, 6, y + 5)
}

const busy = {
  look(b, y, t) {
    handheld(b, 6, y + 1)
    arm(b, 1, y + 1, 5, y + 3)
    if (t % 1.1 < 0.15) b.d(dark, 9, y + 3)
  },
  // Crumbs, and somebody who is glad of them.
  feed(b, y, t) {
    const u = (t % 1.6) / 1.6
    arm(b, 2, y, 8, y + (u < 0.2 ? -1 : 2))
    const deep = -y
    for (let i = 0; i < 3; i++)
      if (u > 0.1 && u < 0.7)
        b.d(light, 11 + R(u * 9) + i * 2, y + 3 + R(Math.min(deep - 4, u * u * 90 - i * 2)))
    const peck = u > 0.55 && u % 0.16 < 0.08 ? 3 : 0
    b.d(dark, 19, -7, 8, 5)
    b.d(pale, 20, -6, 6, 3)
    b.d(dark, 26, -8, 2, 3)
    b.d(dark, 16, -10 + peck, 5, 5)
    b.d(pale, 17, -9 + peck, 3, 3)
    b.d(dark, 14, -8 + peck, 2)
    b.d(dark, 18, -9 + peck)
    b.d(dark, 21, -2, 1, 2)
    b.d(dark, 24, -2, 1, 2)
  },
  fish(b, y, t, it) {
    b.line(dark, 6, y + 3, 24, y - 11, 2)
    b.line(light, 7, y + 2, 24, y - 11)
    arm(b, 2, y, 7, y + 2)
    const bob = R(1.3 * Math.sin(t * 1.4))
    const end = it.deep + bob
    b.d(light, 25, y - 10, 1, end - y + 7)
    b.d(dark, 23, end - 4, 5, 5)
    b.d(light, 24, end - 3, 3, 2)
    b.d(dim, 24, end - 1, 3)
  },
  // A house, again and again, never finished.
  draw(b, y, t) {
    const n = t ? Math.floor(t * 0.7) % 6 : 5
    const strokes = [
      [16, y - 6, 1, 9],
      [16, y + 2, 10, 1],
      [25, y - 6, 1, 9],
      [16, y - 6, 10, 1],
      [20, y - 2, 1, 4],
    ]
    for (const stroke of strokes.slice(0, n)) b.d(light, ...stroke)
    const [u, v] = strokes[Math.min(n, 4)]
    arm(b, 2, y, Math.min(13, u - 2), v + R(1.4 * Math.sin(t * 5)))
  },
  wait(b, y) {
    handheld(b, 3, y + 8)
    arm(b, 2, y, 4, y + 6)
  },
}

/**
 * Only on the old page: another girl with a handheld, doing one small thing. When she is seen she lowers
 * it, looks, waves once and goes on. That is kept; from then on she only looks up for a moment.
 *
 *   g: girlThen({ id: 'girl:marsh', does: 'fish', deep: 30 })
 *
 * - `id` 'girl:<land>'
 * - `does` 'look' into her handheld, 'feed' a bird, 'fish', 'draw' on the wall or 'wait'
 * - `sits` on the edge of what she stands on, her legs over it; `face` 1 or -1, where she looks meanwhile
 * - `deep` how far under her feet the water is for `fish`
 * - `sets` a signal kept for good once she has waved
 * - `says` what is told to whoever cannot see her, once they have met; null for nothing
 * @param {{ id: string, [more: string]: any }} options
 */
export function girlThen({
  id,
  does = 'look',
  face = 1,
  sits = false,
  deep = 0,
  says = described.girlAgain,
  ...own
}) {
  if (!busy[does]) throw Error(id + ' cannot ' + does + ', only ' + Object.keys(busy).join(', '))
  return {
    kind: girl,
    era: 'then',
    w: 16,
    h: 27,
    ...own,
    id,
    does,
    face,
    sits,
    deep,
    says,
  }
}
