// Two white moths behind the page. They keep to the lantern, wherever it hangs or goes. Only one thing is dearer
// to them: a window behind which another lantern waits that she has not seen yet. On that one of them sits down,
// and only a lifted light brings it back.
import { at } from '../../kit/place.js'
import { down, fold } from '../look/places.js'
import { tall, wide } from './windows/shutters.js'

const far = { x: 210, y: 130 }
const shaken = 12
const speed = 70

// The lantern on its hook, or in her hand.
function lampOf({ land }, w) {
  const { cloak } = land.state
  const h = w.hero
  if (!cloak?.on) return { x: cloak ? cloak.x + 14 : fold, y: (cloak?.y ?? down(37)) - 22 }
  return { x: h.x + h.dir * 10, y: h.y - (cloak.held ? 46 : 20) }
}

// She has been in that land, and yet nobody sits in its window.
function windowNear({ land }, w, lamp) {
  let best = null
  let gap = far.x
  for (const pane of land.state.panes?.values() ?? []) {
    if (!w.visits(pane.of) || w.found.has('lantern:' + pane.of)) continue
    const away = Math.abs(pane.x - lamp.x)
    if (away < gap && Math.abs(pane.y - tall / 2 - lamp.y) < far.y) [best, gap] = [pane, away]
  }
  return best
}

const kind = {
  always: true,
  layer: 3,
  start(it) {
    it.pair = [0, 1].map((n) => ({ n, x: fold - 40, y: down(35), clock: n * 2.6, sits: null }))
    it.shaken = 0
  },
  step(it, w, dt) {
    if (w.hero.x > fold + 200) return
    const { cloak } = it.land.state
    const lamp = lampOf(it, w)
    it.x = lamp.x
    it.y = lamp.y
    it.shaken = Math.max(0, it.shaken - dt)
    const pane = it.shaken ? null : windowNear(it, w, lamp)
    const [, second] = it.pair
    if (second.sits && cloak?.held > 0.3 && Math.abs(second.x - w.hero.x) < 90) {
      it.shaken = shaken
      w.noise('flap', second.x, second.y, { volume: 0.3, pitch: 1.5 })
    }
    for (const moth of it.pair) {
      moth.clock += dt
      const on = moth === second && pane
      const a = moth.clock * (moth.n ? 1.7 : 2.3)
      const goal = on
        ? { x: pane.x + wide / 4, y: pane.y - tall / 2 }
        : { x: lamp.x + 17 * Math.cos(a), y: lamp.y + 11 * Math.sin(a * 1.4) }
      const away = Math.hypot(goal.x - moth.x, goal.y - moth.y)
      const quick = away > 300 ? away : Math.min(away, speed * (1 + away / 60) * dt)
      if (away) {
        moth.x += ((goal.x - moth.x) / away) * quick
        moth.y += ((goal.y - moth.y) / away) * quick
      }
      moth.sits = on && away < 2 ? pane : null
    }
  },
  paint(it, b, w, t) {
    for (const { n, x: u, y: v, sits } of it.pair) {
      const [x, y] = [Math.round(u), Math.round(v)]
      const open = sits || w.reduced ? 1 : Math.floor(t * 6 + n) % 2
      b.d('#fffdf2', x, y - 1, 1, 4)
      for (const side of [-1, 1]) {
        const wing = open ? 3 : 1
        b.d('#fffdf2', side > 0 ? x + 1 : x - wing, y - 1, wing, 2)
        if (open) b.d('#b9b4b0', side > 0 ? x + 1 : x - 2, y + 1, 2, 1)
      }
    }
  },
}

export const moths = at(97, 36, { kind, id: 'moths', free: true, w: 120, h: 90 })
