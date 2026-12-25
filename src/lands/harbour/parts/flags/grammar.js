// What a line of flags says. Read from the pole down, on a washing line from left to right: first a thing, then what
// it shall do. NOT turns over whatever comes right after it, and two of them cancel each other.
const acts = new Set(['up', 'come', 'hold', 'where'])
export const weathers = ['rain', 'snow', 'wind', 'fog', 'storm', 'stars']
const things = new Set(['she', 'kettle', 'balloon', 'kite', 'ship', ...weathers])

const words = (clips) => clips.filter(Boolean)

/**
 * `{ thing, except, act, turned }`: `except` means everything but that thing, `act` is null for "here it is",
 * `turned` the opposite. `{ nothing: true }` is a bare line, null what nobody can make sense of.
 * @param {(string | null)[]} clips
 */
export function read(clips) {
  const said = words(clips)
  if (!said.length) return { nothing: true }
  if (said.at(-1) === 'not') return null
  const order = { thing: '', except: false, act: null, turned: false }
  let turned = false
  for (const word of said) {
    if (word === 'not') {
      turned = !turned
      continue
    }
    if (things.has(word) && !order.thing) Object.assign(order, { thing: word, except: turned })
    else if (acts.has(word) && order.thing && !order.act) Object.assign(order, { act: word, turned })
    else return null
    turned = false
  }
  return order
}

/** What is wrong with a line that says nothing, by the names in `prints.crew`. */
export function fault(clips) {
  const said = words(clips)
  if (said.every((word) => word === 'not')) return 'not'
  if (said.at(-1) === 'not') return 'trailing'
  if (said.filter((word) => things.has(word)).length > 1) return 'twoThings'
  if (said.filter((word) => acts.has(word)).length > 1) return 'twoOrders'
  return 'impossible'
}

/** Whether an order means whatever goes by this name. */
export const means = (order, name) =>
  !!order && !order.nothing && (order.thing === name) !== !!order.except

/** What flies from the masts of a land, by the name of the mast. Forgotten with every loading. */
export const lines = (land) => (land.state.lines ??= {})
/** `{ clips, read, spread, since }` of one mast, undefined where nothing flies. */
export const flown = (land, mast) => lines(land)[mast]
