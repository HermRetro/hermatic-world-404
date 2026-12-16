import { routes, neighbor } from '../routes.js'
import { letters } from './letters.js'

export const mailbox = { kind: 'post', x: 273 }

// A single entry follows both halves of an exchange. Even a damaged save
// can't put the letter and its reply in the bag at the same time.
function readRound(saved) {
  const entries = new Map()
  if (saved?.version !== 1) return entries
  let packed = false
  for (const { id } of routes) {
    const step = saved.steps?.[id]
    if (step === 'letter' || step === 'parcel') {
      if (packed) {
        // Put surplus mail back in the correct box.
        if (step === 'parcel') entries.set(id, 'opened')
        continue
      }
      packed = true
    } else if (step !== 'opened' && step !== 'home') continue
    entries.set(id, step)
  }
  return entries
}

function distance(zone, to) {
  const east = (routes.indexOf(to) - routes.indexOf(zone) + routes.length) % routes.length
  return east <= routes.length / 2 ? east : east - routes.length
}

function address(zone, to) {
  const n = distance(zone, to)
  const way = n > 0 ? n + ' east' : -n + ' west'
  return letters[to.id].name + ', ' + to.name + ', ' + way
}

export function createPost(saved = null) {
  const steps = readRound(saved)
  let carrying = routes.find(({ id }) => ['letter', 'parcel'].includes(steps.get(id)))
  let returned = routes.filter(({ id }) => steps.get(id) === 'home').length

  function save() {
    return { version: 1, steps: Object.fromEntries(steps) }
  }

  function destination() {
    if (!carrying) return
    return steps.get(carrying.id) === 'letter' ? neighbor(carrying, 1) : carrying
  }

  // A new letter goes out first. Following the addresses makes one continuous
  // round east, then a round west picking up all the replies on the way back.
  function outgoing(zone) {
    if (!steps.has(zone.id)) return 'letter'
    if (steps.get(neighbor(zone, -1).id) === 'opened') return 'parcel'
  }

  function label({ zone, reading, archive }) {
    if (carrying) return destination() === zone ? 'Deliver' : 'Directions'
    const kind = outgoing(zone)
    if (!kind) {
      if (returned < routes.length) return 'Next mail'
      return archive === 'letter' ? 'Read letter' : archive === 'parcel' ? 'Read reply' : 'Postmark'
    }
    return reading ? 'Take ' + kind : letters[zone.id].name + "'s " + kind
  }

  function act(away) {
    const { zone } = away
    if (carrying) {
      const to = destination()
      if (to !== zone) return { event: 'talk', notice: address(zone, to) }
      const { id } = carrying
      const step = steps.get(id) === 'letter' ? 'opened' : 'home'
      steps.set(id, step)
      carrying = undefined
      if (step === 'home') returned++
      return { event: 'chime', notice: letters[id][step] }
    }

    const kind = outgoing(zone)
    if (kind) {
      const sender = kind === 'letter' ? zone : neighbor(zone, -1)
      if (!away.reading) {
        away.reading = true
        return { event: 'talk', notice: letters[sender.id][kind] }
      }
      away.reading = false
      carrying = sender
      steps.set(sender.id, kind)
      return { event: 'gather', notice: address(zone, destination()) }
    }

    // A player who started in the middle or took a shortcut can always
    // find the nearest box with mail waiting, even across the end of the loop.
    for (let n = 1; n <= routes.length / 2; n++) {
      for (const dir of [n, -n]) {
        const next = neighbor(zone, dir)
        if (outgoing(next)) return { event: 'talk', notice: address(zone, next) }
      }
    }
    // The finished boxes keep both halves of the correspondence to reread.
    const page = away.archive
    away.archive = page === 'letter' ? 'parcel' : page === 'parcel' ? null : 'letter'
    return { event: 'talk', notice: page ? letters[zone.id][page] : '12 parcels home! All signed.' }
  }

  return {
    save,
    act,
    label,
    outgoing,
    destination,
    direction: (zone) => (carrying ? Math.sign(distance(zone, destination())) : 0),
    cargo: () => carrying && steps.get(carrying.id),
    received: (id) => steps.get(id) === 'home',
    wrapping: (zone) => steps.get(neighbor(zone, -1).id) === 'opened',
    complete: () => returned === routes.length,
    name: (id) => letters[id].name,
    news: (id, night) => (night ? letters[id].night : letters[id].day),
  }
}
