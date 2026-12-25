import { cream, ink, peach } from '../../art/brush.js'
import { cabinX, floorAt } from '../../trails/atlas.js'
import { still } from '../kit/paint/decor.js'
import { note } from '../kit/parts/notes/note.js'

// The post goes out at five. The sky starts afresh on a reload, so keep how
// many deliveries have come, not a date that may be many days in the future.
const morning = (w) => w.sky.day() - Number(w.sky.clock() < 5)
const arrived = (w, it) => w.found.has('marsh/lower-ebb') && it.land.kept.deliveries >= 2

export function secondPost(w) {
  if (!w.found.has('marsh/lower-ebb') || w.found.has('page:lower-ebb')) return
  const { kept, state } = w.lands.get('road')
  if (![0, 1, 2].includes(kept.deliveries)) kept.deliveries = 0
  if (kept.deliveries >= 2) return
  const today = morning(w)
  state.lastPost ??= today
  if (today <= state.lastPost) return
  kept.deliveries = Math.min(2, kept.deliveries + today - state.lastPost)
  state.lastPost = today
  w.save()
}

// Pinned just above the cat flap. It shares the ordinary reader, the satchel
// and its way of fetching a paper which is still on the way.
const x = cabinX - 43
const card = note({ id: 'page:lower-ebb', look: 'postcard', lies: 'pinned' })
const faces = [false, true].map((lift) =>
  still(24, 46, ({ d, disk }) => {
    d(ink, 1, 2, 22, 17)
    d(cream, 2, 3, 20, 15)
    d('#d06962', 4, 5, 16, 5)
    disk(peach, 10, 8, 2)
    d('#345b79', 4, 10, 16, 6)
    d('#6eb3b0', 5, 11, 14)
    d(peach, 8, 11, 4)
    d(peach, 9, 13, 2)
    d(ink, 10, 1, 4, 4)
    d('#e24743', 10, 1, 3, 3)
    d(peach, 10, 1)
    if (lift) {
      d(ink, 19, 14, 4, 5)
      d(cream, 18, 13, 4, 3)
    }
  }),
)
export const wetPost = {
  ...card,
  faces,
  x,
  y: floorAt(x),
  only: arrived,
  kind: { ...card.kind, paint: undefined, atop: card.kind.paint },
}
