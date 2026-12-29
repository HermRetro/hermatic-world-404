import { createModuleStream } from '@hermretro/hermatic-engine/streaming'
import { spawnX, summit, ledges } from '../trails/atlas.js'
import { jetty, neighbor } from '../frontier/routes.js'
import { entrances } from '../interiors/places.js'
import { thresholds } from '../nature/secrets.js'
import { province, districts } from './regions.js'
import { landsNear } from '../lands/places.js'
import { patience } from './patience.js'

/** @type {Record<string,()=>Promise<unknown>>} */
const catalog = {
  paths: async () => (await import('./country.js')).paths,
  lake: async () => (await import('./country.js')).lake,
  west: () => import('../trails/districts/west.js'),
  east: () => import('../trails/districts/east.js'),
  north: () => import('../trails/districts/north.js'),
  voyage: () => import('./voyage.js'),
  coast: () => import('../frontier/art/coast.js'),
  valleys: () => import('../frontier/art/valleys.js'),
  highlands: () => import('../frontier/art/highlands.js'),
  rooms: () => import('../interiors/render.js'),
  lands: () => import('./country.js'),
  satchel: () => import('./satchel.js'),
  books: () => import('../lands/books/index.js'),
  blank: () => import('../lands/blank/index.js'),
  burrows: () => import('../lands/burrows/index.js'),
  canopy: () => import('../lands/canopy/index.js'),
  clockwork: () => import('../lands/clockwork/index.js'),
  deadair: () => import('../lands/deadair/index.js'),
  edge: () => import('../lands/edge/index.js'),
  harbour: () => import('../lands/harbour/index.js'),
  marsh: () => import('../lands/marsh/index.js'),
  mines: () => import('../lands/mines/index.js'),
  overflow: () => import('../lands/overflow/index.js'),
  samehill: () => import('../lands/samehill/index.js'),
  seam: () => import('../lands/seam/index.js'),
  sleeper: () => import('../lands/sleeper/index.js'),
  still: () => import('../lands/still/index.js'),
  thumbnail: () => import('../lands/thumbnail/index.js'),
  undercroft: () => import('../lands/undercroft/index.js'),
  underside: () => import('../lands/underside/index.js'),
  unfinished: () => import('../lands/unfinished/index.js'),
  waterworks: () => import('../lands/waterworks/index.js'),
}
const warmed = patience()
// What fails in the background is asked for again after a while. A required failure
// pauses at the last complete frame until it arrives, or until retry or reset.
const stream = createModuleStream(catalog, {
  concurrency: 3,
  timeoutMs: 90000,
  onError: (_error, id) => {
    warmed.failed(id)
    console.warn('Scene unavailable', id)
  },
})
export const pack = stream.get
export const rules = () => pack('voyage')
export const lands = () => pack('lands')
export const landPack = pack
// The opening has time to spare: whatever the first minutes need arrives behind it.
const first = ['lands', 'paths', 'lake']
/** @param {(share: number) => void} report hears how much of it is here */
export function gather(report) {
  let here = 0
  return Promise.allSettled(
    first.map(async (id) => {
      warmed.add(id)
      await stream.require([id])
      report(++here / first.length)
    }),
  )
}
export const requestJournal = () => stream.require(['voyage'])
/** What her map and her shelf are made of, and the packs named. Hears of each as it arrives. */
export const requestSatchel = (ids, arrived) =>
  Promise.allSettled(
    ['lands', 'satchel', ...ids]
      .filter((id) => Object.hasOwn(catalog, id) && !pack(id))
      .map((id) => stream.require([id]).then(arrived)),
  )
function approach(id) {
  if (warmed.has(id)) return
  warmed.add(id)
  stream.warm([id])
}

const passages = ledges.filter((p) => p.door !== null)
const doors = [...entrances, ...thresholds].map((p) => p.outside)
export function prepare(g, width) {
  if (g.away) {
    const { zone, hero } = g.away
    if (hero.x < 175 || hero.x > 1200) approach(province(neighbor(zone, hero.x < 175 ? -1 : 1).id))
    if (hero.x > 950) approach(province(zone.shortcut))
    const id = province(zone.id)
    if (!pack(id)) return stream.require([id])
    return
  }
  if (g.room) {
    if (!pack('rooms')) return stream.require(['rooms'])
    // The board of cork in the cabin shows what the books of the world have drawn.
    if (g.room.place.id === 'cabin') approach('books')
    return
  }
  if (!g.started) return
  const { x, y } = g.hero
  approach('lands')
  // Only the first few steps can be walked without them.
  const farther = g.trail || g.land || Math.abs(x - spawnX) > 240
  if (farther && !pack('lands')) return stream.require(['lands'])
  for (const { id } of landsNear(x, y, 1500, 1000)) approach(id)
  // What the lands ask for themselves, like the words of a page lying near or the land at the end of a line.
  for (const id of g.wild?.wanted ?? []) approach(id)
  // The land a journey leads to may take its time. What has failed or takes too long holds the picture.
  const { toward, overdue } = g.hero.ride ?? {}
  const awaited = Object.hasOwn(catalog, toward ?? '') && !pack(toward)
  if (awaited && (overdue || warmed.broken(toward))) return stream.require([toward])
  // Neither a room nor a wall of it may be missing once it can be seen.
  const seen = landsNear(x, y, width / 2 + 60, 260).filter(({ id }) => !pack(id))
  if (seen.length) return stream.require(seen.map(({ id }) => id))
  if (g.logbook && !pack('voyage')) {
    approach('voyage')
    if (x > summit.x - 380) return stream.require(['voyage'])
  }
  if (Math.abs(x - jetty) < 270) {
    approach('voyage')
    approach(province(g.journey?.last ?? g.logbook?.last))
  }
  if (g.sailing && !pack('voyage')) return stream.require(['voyage', province(g.logbook?.last)])
  if (!warmed.has('rooms') && doors.some((door) => Math.abs(x - door) < 200)) approach('rooms')
  const reach = width / 2 + 36
  for (const mouth of passages) {
    if (mouth.trail !== g.trail || Math.abs(mouth.x - x) > 240) continue
    const destination = ledges[mouth.door]
    if (destination.trail) approach('paths')
    for (const { id, start, end } of districts)
      if (destination.x + reach >= start && destination.x - reach <= end) approach(id)
  }
  if (!pack('paths')) {
    if (g.trail || g.hero.climbing || g.hero.y > 315 || x + reach > 1940 || x - reach < -734)
      return stream.require(['paths'])
    if (x > 350 || x < -120) approach('paths')
  }
  for (const { id, start, end } of districts) {
    if (x + reach + 260 < start || x - reach - 260 > end || pack(id)) continue
    if (x + reach >= start && x - reach <= end) return stream.require([id])
    approach(id)
  }
}
