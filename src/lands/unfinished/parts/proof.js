import { ink, cream, peach } from '../../../art/brush.js'
import { reaches } from '../../kit/parts/instruments/flow.js'
import { takeOut } from '../../kit/parts/instruments/hand.js'

// Light travels where the ink would go. It can pass a missing partition
// or find a gap without using up a pot. When a paw stops a leak, the
// reflection changes immediately.
const R = Math.round
const light = '#8ff2ef'
const leak = '#ff926c'

export function inspect(it, w) {
  it.land.state.proof = { ring: it, until: w.time + 7 }
  takeOut(it, w, 'lens')
  w.noise('lens-click', it.x, it.y)
}

function ends({ d }, x, y, wide, tint) {
  for (const dir of [-1, 1]) {
    const u = x + dir * wide
    d(ink, u - 2, y - 4, 5, 8)
    d(tint, u - 1, y - 3, 3, 6)
    d(cream, u - 1, y - 3, 2, 1)
  }
}

function drop({ d }, x, y, tint) {
  d(ink, x - 3, y - 2, 7, 5)
  d(ink, x - 1, y - 5, 3, 3)
  d(tint, x - 2, y - 1, 5, 3)
  d(tint, x, y - 4, 1, 3)
  d(cream, x - 1, y - 1)
}

function shine(it, b, w) {
  const { all, leak: trouble } = reaches(it, w)
  const pulse = w.reduced ? 0.5 : (w.time * 0.65) % 1
  for (const one of all) {
    const x = R(one.home.x),
      y = R(one.home.y)
    // Treat ledges and holes differently. Filling a door cuts the
    // ground away. A shelf gains a good edge to land on.
    if (one.opens) {
      const [c, r] = one.opens.at
      const bx = one.land.left + c * 16
      const by = one.land.top + r * 16
      const width = one.opens.hole[0].length * 16
      for (let u = 4; u < width; u += 8) b.d(light, bx + u, by + R(16 * pulse), 2, 3)
    }
    for (const [a, z, v] of one.solid) {
      const start = R((z - a - 8) * pulse)
      b.d(light, x + a + start, y + v - 2, 8, 2)
      b.d(cream, x + a + start + 1, y + v - 2, 4)
    }
    if (one.mouth && one !== it) ends(b, R(one.x), R(one.y) - 5, 9, light)
    for (const gap of one.gaps) {
      const destX = x + gap.at[0],
        destY = y + gap.at[1]
      const open = gap === trouble?.gap
      ends(b, destX, destY, gap.wide * 8, open ? leak : light)
      if (!open) continue
      const [dx, dy] = gap.way ?? [0, 1]
      drop(b, destX + R(dx * (5 + 12 * pulse)), destY + R(dy * (5 + 12 * pulse)), leak)
    }
    one.trace?.(one, b, w)
  }
  return trouble ? leak : light
}

export function collar(it, b, w) {
  if (!it.mouth || it.turn || !w.meets(it)) return
  const x = R(it.x),
    y = R(it.y) - 5
  // The neck of a pot stays visible. A small brass rivet takes its
  // place on a drawing fixed by the travelling bottle.
  if (it.real && !it.cup.has && (it.source ?? it) === it) {
    b.d(ink, x - 3, y - 3, 7, 7)
    b.d(peach, x - 2, y - 2, 5, 5)
    b.d(ink, x - 1, y - 1, 3, 3)
    b.d(cream, x - 2, y - 2, 2)
  }
  const trial = it.land.state.proof
  if (trial?.ring === it && trial.until > w.time && !it.real) {
    ends(b, x, y, 9, shine(it, b, w))
  } else if (Math.hypot(x - w.hero.x, y - w.hero.y + 16) < 95 && w.target(w.hero)?.it === it) {
    ends(b, x, y, 8, it.cup.has ? light : peach)
  }
}
