import { murmurs } from '../texts.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { crate } from '../../kit/parts/loads/crate.js'
import { at } from '../../kit/place.js'
import { odds } from '../../odds.js'
import { coil } from '../parts/coil.js'
import { greatBell, hanging } from '../parts/greatbell.js'
import { slot } from '../parts/slot.js'
import { clothStall, oldGate, oldLamp } from '../parts/stall.js'

// 7. The stall. In the old street a stall stands right over the chimney island. It is folded away when the bell
// calls to supper, and that lies in the fallen tower, too heavy for a hand and just right for a crate.

// Somebody calls the street in. She hears it once, wherever she is.
const caller = {
  always: true,
  start: (it, w) => (it.supper = w.on(it.land, 'supper')),
  step(it, w) {
    const supper = w.on(it.land, 'supper')
    if (supper === it.supper) return
    it.supper = supper
    if (!supper || w.kept(it) || w.line) return
    w.keep(it)
    const h = w.hero
    w.say(murmurs.supper, { x: h.x + 40, y: h.y - 24, h: 0 }, { murmur: true })
  },
}

// She cannot climb with the crate in her arms. Whoever drops it down a shaft finds it at its place again.
const porter = {
  always: true,
  step(it, w) {
    const box = (it.box ??= it.land.things.find((one) => one.name === 'tower-crate'))
    const h = w.hero
    if (!box || box === w.carried || Math.abs(box.homeY - box.y) < 32) return
    if (Math.abs(box.x - h.x) > 380 || Math.abs(box.y - h.y) > 240) w.begin(box)
  },
}

const lamps = [5, 14, 34, 53, 75, 87].map((col) => at(col, 35, oldLamp()))

export const stall = [
  at(13, 72, greatBell({ id: 'bell', dx: -8 })),
  at(24, 72, crate({ id: 'tower-crate', era: 'now' })),
  at(25, 72, { kind: porter, w: 1, h: 1, free: true }),
  at(60, 40, { kind: caller, id: 'called', w: 1, h: 1, free: true }),
  // Then
  at(56, 35, clothStall({ id: 'stall', when: '!supper' })),
  at(24, 35, oldGate({ id: 'old-gate', when: 'supper' })),
  at(48, 14, { kind: { layer: -1, paint: (it, b) => hanging(b.ctx, it.x - 8, it.y) }, era: 'then', free: true }), // prettier-ignore
  lamps,
  // Today
  at(29, 35, slot()),
  at(79, 35, slot()),
  at(58, 35, odd({ ...odds.undercroft, era: 'now' })),
  at(59, 35, coil({ id: 'island-coil', sets: 'island', era: 'now', dx: -4 })),
]
