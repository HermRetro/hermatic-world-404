import { batch } from './grist.js'

// After a shop is back on its feet its keeper can take a shift outside.
// The same clock drives the bench, both sides of the door and the return.
// Loads, delivery sites and resting poses belong to these households.
const jobs = {
  kiln: {
    to: 161,
    holds: 'loaf',
    stop: 5,
    pet: 241,
    act: 'wave',
    says: 'The heel goes to Ash. The cat thinks otherwise.',
  },
  chimney: {
    to: 78,
    holds: 'tray',
    back: 'tray',
    stop: 7,
    pet: 141,
    act: 'drinks',
    says: 'Two cups. The climbers come home in pairs.',
  },
  sorting: {
    to: 199,
    holds: 'parcel',
    stop: 3.8,
    act: 'opens',
    says: 'If it fits in the red case, it goes by air.',
  },
  garden: {
    to: 137,
    holds: 'bucket',
    back: 'bucket',
    stop: 6,
    act: 'waters',
    says: 'A little water for the ones that bloom at dark.',
  },
  loft: {
    to: 76,
    holds: 'case',
    back: 'case',
    stop: 4.2,
    pet: 137,
    act: 'polishes',
    says: 'I know that squeak. He needs a drop of oil.',
  },
  gantry: {
    to: -177,
    holds: 'case',
    back: 'box',
    stop: 6,
    act: 'opens',
    says: 'The lost luggage always beats the train here.',
  },
}

export function jobFor(g, p) {
  if (g.reduced || !jobs[p.plan]) return
  if (g.finds.has(p.plan === 'kiln' ? batch : 'open-' + p.id)) return jobs[p.plan]
}

export const benchTime = (p) => 4 + Math.abs(p.keeper % 5) * 0.5
export const insideTime = (p) => benchTime(p) + 3 + (2 * Math.abs(p.errand - p.keeper)) / 36

// Carry the current work motion into the new routine on the first repair;
// there is no jump from the far side of the room back to the bench.
export function beginRounds(g, p) {
  if (!jobFor(g, p)) return
  g.waiting ??= {}
  g.waiting[p.id] = g.time - ((g.room.workTime ?? 0) % insideTime(p))
}

export function route(g, p) {
  const job = jobFor(g, p)
  if (!job) return
  const local = insideTime(p)
  const speed = 38
  const hall = Math.abs(p.keeper) / speed
  const out = Math.abs(job.to) / speed
  const trip = hall + out
  const elapsed = g.time - (g.waiting?.[p.id] ?? 0)
  const phase = elapsed % (local + trip * 2 + job.stop)
  if (phase < local) return { time: phase }
  const leg = phase - local
  const returning = leg >= trip + job.stop
  const resting = leg >= trip && !returning
  const travel = resting ? trip : returning ? trip * 2 + job.stop - leg : leg
  const outside = travel >= hall
  const x = Math.round(outside ? (job.to * (travel - hall)) / out : p.keeper * (1 - travel / hall))
  const facing = Math.sign(outside ? job.to : -p.keeper) * (returning ? -1 : 1)
  return {
    shift: {
      x,
      outside,
      facing,
      motion: resting ? 0 : facing,
      carrying: returning ? job.back : job.holds,
      job,
      returning,
      away: resting,
      work: leg - trip,
      step: Math.floor((travel * speed) / 4) % 4,
    },
  }
}
