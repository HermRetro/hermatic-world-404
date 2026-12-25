import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../../lighting/lights.js'
import { ink, cream } from '../../../../art/brush.js'
import { mood, since, luck, beat, pleases } from './being.js'
import { animal, blinks } from './manners.js'
import { swim, wet } from '../../steer.js'

const links = 26
const skin = ['#d9f7c4', '#5fb7a2', '#2f6f7d', '#17304d']

const kind = animal('eel', {
  layer: 1,
  start(it) {
    // Its body goes wherever its head has been.
    it.back = new Float32Array(links * 2)
    for (let n = 0; n < links; n++) {
      it.back[2 * n] = it.x - it.dir * n * 2
      it.back[2 * n + 1] = it.y
    }
    it.goalX = it.x
    it.goalY = it.y
    it.wait = 0
    it.fed = false
    it.spark = 0
    mood(it, 'roam')
  },
  hum: () => 'hum',
  hear(it, w, { name, x, y }) {
    if (!pleases(it, name) && name !== 'splash') return
    it.goalX = x
    it.goalY = Math.max(y, it.homeY - it.range)
    settle(it, w)
    mood(it, 'heed')
  },
  // It means well, but it does tingle.
  touch(it, w, h) {
    if (it.spark > 0) return
    it.spark = 1.4
    h.vx += Math.sign(h.x - it.x || 1) * 130
    h.vy -= 60
    w.noise('spark', it.x, it.y)
    w.puff({
      x: h.x,
      y: h.y - 24,
      count: 9,
      spread: 60,
      life: 0.4,
      gravity: 0,
      colors: skin,
      glow: true,
    })
  },
  step(it, w, dt) {
    if (beat(it, w)) think(it, w)
    it.spark = Math.max(0, it.spark - dt)
    const pace = it.mood === 'hide' ? 120 : it.mood === 'heed' ? 78 : 40
    const there = swim(
      w,
      it,
      it.goalX,
      it.goalY + (w.reduced ? 0 : Math.sin(it.clock * 3) * 3),
      pace,
      dt,
    )
    if (Math.abs(it.vx) > 4) it.dir = it.vx < 0 ? -1 : 1
    if (there || since(it) > it.wait + 6) {
      if (it.mood === 'heed' && since(it) < it.stays) return trail(it)
      it.wait = 1 + luck(it) * 2
      const [u, v] = [luck(it) - 0.5, luck(it) - 0.5]
      it.goalX = it.homeX + u * 2 * it.range
      it.goalY = it.homeY + v * it.range * 0.6
      settle(it, w)
      it.mood = 'roam'
      it.moodAt = it.clock
    }
    trail(it)
    feed(it, w)
  },
  light: (it) => ({ x: it.x, y: it.y - 3, radius: it.fed || it.spark > 0 ? 66 : 34, by: 'eel' }),
  paint(it, b, w, t) {
    const { back } = it
    const wake = w.reduced ? 0 : Math.floor(t * 8)
    const thick = (n) => (n < 3 ? 5 : n < 16 ? 6 : Math.max(2, 6 - Math.round((n - 16) * 0.45)))
    for (let n = links - 1; n >= 0; n--) {
      const s = thick(n)
      b.d(ink, Math.round(back[2 * n]) - (s >> 1) - 1, Math.round(back[2 * n + 1]) - s - 1, s + 2, s + 2)
    }
    for (let n = links - 1; n >= 0; n--) {
      const s = thick(n)
      const x = Math.round(back[2 * n]) - (s >> 1)
      const y = Math.round(back[2 * n + 1]) - s
      b.d(skin[2], x, y, s, s)
      b.d(skin[1], x, y, s, Math.max(1, s - 3))
      if (n % 4 === 1) b.d(skin[3], x + 1, y + s - 2, 2, 1)
      // The charge runs from its tail to its head.
      if ((n + wake) % 9 === 0 || it.spark > 1.1 || (it.fed && (n + wake) % 3 === 0))
        b.d(skin[0], x + 1, y + 1, 2, 2)
      // A fin all along its back.
      if (n > 4 && n % 2) b.d(skin[1], x + (s >> 1), y - 2, 1, 2)
    }
    const x = Math.round(it.x)
    const y = Math.round(it.y)
    const side = it.dir
    const d = (color, u, v, wide, tall) =>
      b.d(color, side > 0 ? x + u : x - u - wide + 1, y + v, wide, tall)
    d(ink, -3, -8, 10, 9)
    d(skin[1], -2, -7, 8, 5)
    d(skin[2], -2, -3, 8, 3)
    d(skin[0], -1, -7, 5, 1)
    if (blinks(it, t)) d(skin[3], 2, -5, 3, 1)
    else {
      d(cream, 2, -6, 3, 3)
      d(ink, 4, -6, 1, 2)
    }
    d(skin[3], 3, -2, 4, 1)
    d(skin[3], 2, -3, 1, 1)
    const power = it.fed || it.spark > 0 ? 0.95 : 0.4
    emit(b.ctx, x, y - 3, it.fed || it.spark > 0 ? 66 : 38, cool, power)
  },
})

// Light hurts its eyes: it goes to the far side of whatever shines.
function think(it, w) {
  let worst = null
  let most = 0.28
  for (const light of w.lights) {
    if (light.by) continue
    const glare = 1 - Math.hypot(light.x - it.x, light.y - it.y) / (light.radius * 1.25)
    if (glare <= most) continue
    most = glare
    worst = light
  }
  if (!worst) return
  if (it.mood === 'hide' && since(it) < 0.6) return
  const away = it.x < worst.x ? -1 : 1
  it.goalX = it.homeX + away * it.range
  it.goalY = it.homeY
  settle(it, w)
  // Cornered, it slips by underneath.
  if (Math.abs(it.goalX - it.x) < 12) it.goalX = it.homeX - away * it.range
  it.mood = 'hide'
  it.moodAt = it.clock
}

// The nearest water to where it would like to go, on the way there.
function settle(it, w) {
  const { goalX, goalY } = it
  for (let n = 0; n <= 10; n++) {
    it.goalX = goalX + ((it.x - goalX) * n) / 10
    it.goalY = goalY + ((it.y - goalY) * n) / 10
    if (wet(w, it.goalX, it.goalY - it.h) && wet(w, it.goalX, it.goalY)) return
  }
}

function trail(it) {
  const { back } = it
  back[0] = it.x
  back[1] = it.y
  for (let n = 1; n < links; n++) {
    const dx = back[2 * n] - back[2 * n - 2]
    const dy = back[2 * n + 1] - back[2 * n - 1]
    const far = Math.hypot(dx, dy)
    if (far <= 2) continue
    back[2 * n] = back[2 * n - 2] + (dx / far) * 2
    back[2 * n + 1] = back[2 * n - 1] + (dy / far) * 2
  }
}

// Any part of it will do, as long as it touches.
function feed(it, w) {
  if (!it.sets || !beat(it, w, 6)) return
  const [dx, dy] = it.at ?? [0, 0]
  const x = it.homeX + dx
  const y = it.homeY + dy
  let fed = false
  for (let n = 0; n < links && !fed; n += 3)
    fed = Math.hypot(it.back[2 * n] - x, it.back[2 * n + 1] - y) < it.reaches
  if (fed === it.fed) return
  it.fed = fed
  w.set(it.land, it.sets, fed)
  if (fed) w.noise('spark', x, y)
}

/**
 * An electric eel, for water. While any part of it lies within `reaches` pixels of `at: [dx, dy]` it gives
 * its power there and the signal `sets` is on; put a `socket({ gives: 'power', when })` or any contact at that
 * place. It swims to a tune or a splash and waits `stays` seconds, but it wants the dark: any lamp drives it
 * to the other end of its `range`. Touching it tingles and pushes her off.
 */
export const eel = (options = {}) => ({
  kind,
  free: true,
  w: 12,
  h: 7,
  range: 90,
  reaches: 24,
  stays: 9,
  shy: 0,
  ...options,
})
