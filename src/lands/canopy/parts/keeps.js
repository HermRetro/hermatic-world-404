import { hand } from '../../kit/parts/loads/holders.js'

// What lies on the boughs stays there, also in a save: "draught street-stone 88;…", the last number being how far
// from the trunk. What lies where it belongs anyway is not written down.
const boughsOf = (land) => land.things.filter((one) => one.give && one.kind.borne)
const rootOf = (bough) => bough.x - (bough.dir * bough.w) / 2

const kind = {
  always: true,
  step(it, w) {
    if (w.ticks % 60) return
    const list = []
    for (const load of it.land.things) {
      const bough = load.what && load.under
      if (!bough?.give || load.gone || load === w.carried) continue
      if (Math.abs(load.x - load.homeX) < 40 && Math.abs(load.homeY - bough.homeY) < 40) continue
      list.push([bough.name, load.name, Math.round((load.x - rootOf(bough)) * bough.dir)].join(' '))
    }
    it.land.kept.loads = list.join(';')
  },
}
export const keeper = { kind, free: true }

// Where the queen's box was at rest when the game was left.
function box(land, w) {
  const [x, y] = (land.kept.queen || '').split(' ').map(Number)
  const queen = land.things.find((one) => one.what === 'queen')
  if (!y || w.on(land, 'bees')) return
  hand(w, queen, x, y)
  queen.slipX = queen.slipY = 0
}

/** After a save has been read: everything on its bough again, before the first step. */
export function relay(land, w) {
  box(land, w)
  for (const line of (land.kept.loads ?? '').split(';').filter(Boolean)) {
    const [name, id, far] = line.split(' ')
    const bough = boughsOf(land).find((one) => one.name === name)
    const load = land.things.find((one) => one.name === id && one.what)
    if (!bough || !load) continue
    const x = rootOf(bough) + bough.dir * Number(far)
    hand(w, load, x, Math.round(bough.kind.floor(bough, x)))
    load.slipX = load.slipY = 0
    load.placed = { state: land.state, x: load.x, y: load.y }
  }
}
