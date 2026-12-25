import { size } from '../../kit/tiles.js'
import { people } from '../texts.js'
import { fault, lines } from '../parts/flags/grammar.js'

// The two keepers see every sentence that is hoisted anywhere and have something to say about most of them. Here is
// written down what she has said last, and when, so that they know it when she comes by.
const stands = 1.2
const nameOf = ({ thing, act, turned, except }) =>
  [except && 'not', thing, turned && 'not', act].filter(Boolean).join(' ')

const book = (land) => (land.state.heard ??= {})
/** The mast at which something was said within the last seconds, or undefined. */
export function lately(land, name, seconds = 90) {
  const one = book(land)[name]
  return one && land.state.now - one.at < seconds ? one.mast : undefined
}

function write(land, w, name, mast) {
  book(land)[name] = { at: w.time, mast }
}

function listen(it, w) {
  const { land } = it
  for (const [mast, entry] of Object.entries(lines(land))) {
    // What flies there from the beginning is not hers.
    if (it.known.has(entry) || entry.obeyed === 0 || w.time - entry.since < stands) continue
    if (!entry.spread) {
      it.known.add(entry)
      write(land, w, 'limp', mast)
      continue
    }
    if (entry.read && entry.obeyed === undefined) continue
    it.known.add(entry)
    write(land, w, 'any', mast)
    if (!entry.read) write(land, w, wrong(entry.clips), mast)
    else if (!entry.read.nothing) write(land, w, nameOf(entry.read), mast)
  }
}
function wrong(clips) {
  const said = clips.filter(Boolean)
  if (said.join() === 'where') return 'where'
  const kind = fault(clips)
  return kind === 'twoThings' && said.includes('kettle') ? 'two kettles' : kind
}

// The house comes over, and whoever waited for it so long says so. It is heard as far as the house.
function greet(it, w) {
  const house = (it.house ??= it.land.things.find((one) => one.id === it.land.id + '/house'))
  const over = Math.abs(house.off) > 18 * size - 2 ? Math.sign(house.off) : 0
  if (over && over !== it.over && Math.abs(w.hero.x - house.x) < 260)
    w.beside = { text: people[over < 0 ? 'ada' : 'bram'].house, until: w.time + 4 }
  it.over = over
}

const kind = {
  always: true,
  start(it) {
    it.known = new WeakSet()
    it.over = 0
    it.land.state.heard = {}
  },
  step(it, w) {
    it.land.state.now = w.time
    listen(it, w)
    greet(it, w)
  },
  paint() {},
}
export const ears = { id: 'ears', kind, w: 1, h: 1, free: true }
