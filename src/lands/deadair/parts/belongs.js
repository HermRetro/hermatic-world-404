import { holderOf } from '../../kit/parts/loads/holders.js'
import { calmAt, origin } from '../places.js'
import { programmes } from '../rooms/programmed.js'

// Things belong to the programme they were put down in. On her head they come along, in the air they are
// everywhere, and as soon as they lie still they stay with the channel of that moment. Where it is calm, and on
// the iron that every channel has in the calm rooms, they are there on all.
const numberOf = (page) => (page === 'fifth' ? 5 : programmes.indexOf(page) + 1)
const farAway = { x: 720, y: 440 }

/** The channel a thing belongs to, 1 to 5, or 0 for all of them: in calm places, in her hands, in the air. */
export const belongsTo = (it) => it.channel ?? 0

function settle(it, channel, w) {
  it.channel = channel
  // On the fifth channel there is only iron: whatever lies on that is to be seen, all else would hang in the air.
  const iron = channel && w.plane.filled(Math.round(it.x), it.y, it.y + 1, false, 'fifth')
  const page = channel === 5 ? 'fifth' : programmes[channel - 1]
  it.page = channel ? (iron && channel !== 5 ? [page, 'fifth'] : page) : undefined
}

function channelAt(it, w) {
  // Whatever it was put into knows better.
  const holder = holderOf(it)
  if (holder?.channel) return holder.channel
  if (calmAt(it.x, it.y - 4)) return 0
  return numberOf(w.plane.showing(it.land, it.x, it.y - 4, false))
}

// Where everything lies is one short list in the save, a line for each thing: its name, its place in the land and
// its channel. What has never been moved is not in it.
const nameOf = (it) => (it.native ?? it.land).id + '/' + it.name
const keptOf = (w) => w.lands.get('deadair').kept
function write(it, w, { x, y } = it, channel = it.channel) {
  if (it.land.id !== 'deadair') return
  const line = [it.name, Math.round(x) - origin[0], Math.round(y) - origin[1], channel].join()
  const { props } = keptOf(w)
  if (props.includes(line)) return
  keptOf(w).props = [...without(props, it), line]
  w.save()
}
const without = (props, it) => props.filter((one) => one.split(',')[0] !== it.name)
const lineOf = (it, w) => keptOf(w).props.find((one) => one.split(',')[0] === it.name)

/** Whether nobody has ever moved it from its place, or it has gone back there. */
export const untouched = (it, w) => w.carried !== it && it.moved === false && !holderOf(it)

/** Sends a thing back to where it belongs, as if nobody had ever touched it. */
export function goesHome(it, w) {
  if (w.carried === it) return
  keptOf(w).props = without(keptOf(w).props, it)
  it.placed = null
  w.begin(it)
  w.save()
}

/**
 * Makes a load belong to channels: `belongs(chair({ id: 'chair-1' }), { from: 2 })`. `from` is the channel its
 * own place is on, 0 for a calm place. It stays wherever she puts it down, also in the save, and only what ends up
 * outside of the land goes home. `fixed(it, w)` is true while it cannot be lifted, because it is still a part of
 * something.
 *
 * @param {any} load
 * @param {{ from: number, fixed?: (it: any, w: any) => boolean }} options
 */
export function belongs(load, { from, fixed = () => false }) {
  const { kind } = load
  const page = from ? programmes[from - 1] : undefined
  // A tossed prop travels across channels just like one she carries. The
  // handoff happens on release, before a second dial can turn underneath it.
  const toss = (it, w, h, tool) => {
    const result = kind.touchedBy[tool](it, w, h, tool)
    if (result === 'throw') {
      it.moved = it.flying = true
      settle(it, 0, w)
    }
    return result
  }
  return {
    ...load,
    page,
    kind: {
      ...kind,
      returns: false,
      touchedBy: kind.touchedBy && { bobbin: toss, umbrella: toss },
      acceptsTool: (it, w, tool) => !fixed(it, w) && kind.acceptsTool(it, w, tool),
      start(it, w) {
        it.moved = false
        it.channel = from
        it.page = page
        kind.start(it, w)
        const line = lineOf(it, w)
        if (!line || it.placed) return
        const [x, y, channel] = line.split(',').slice(1).map(Number)
        Object.assign(it, { x: origin[0] + x, y: origin[1] + y, moved: true })
        settle(it, channel, w)
      },
      step(it, w, dt) {
        const held = fixed(it, w)
        if (!held) kind.step(it, w, dt)
        if (w.carried === it) {
          it.moved = true
          settle(it, 0, w)
          it.flying = true
          // Whoever stops here for today finds it at her feet again.
          const h = w.hero
          const firm = h.ground && !h.ground.land
          if (firm && w.ticks % 60 === 0 && w.landOf(h.x, h.y - 4)?.id === 'deadair')
            write(it, w, h, channelAt({ x: h.x, y: h.y, land: w.lands.get('deadair') }, w))
          return
        }
        const lies = held || holderOf(it) || it.under || it.wet
        if (it.flying && lies) {
          it.flying = false
          settle(it, channelAt(it, w), w)
        }
        if (it.moved && !it.flying && lies && w.ticks % 12 === 0) write(it, w)
      },
      buried(it, w) {
        goesHome(it, w)
        it.stuck = true
      },
      prompt: (it, w) => (fixed(it, w) ? null : kind.prompt(it, w)),
    },
  }
}

/** One of it serves the land: what was carried out of it, or fell out of it, comes home once she is elsewhere. */
export const keeper = () => ({
  kind: {
    always: true,
    step(it, w) {
      if (w.ticks % 60) return
      const { land } = it
      for (const other of w.lands.values())
        for (const one of other.things) {
          if (one.moved === undefined || nameOf(one) !== land.id + '/' + one.name || w.carried === one)
            continue
          const inside = other === land && one.x > land.left && one.x < land.right && one.y < land.bottom
          const { hero } = w
          const seen = Math.abs(one.x - hero.x) < farAway.x && Math.abs(one.y - hero.y) < farAway.y
          if (!inside && !seen) goesHome(one, w)
        }
    },
  },
  w: 0,
  h: 0,
  free: true,
})
