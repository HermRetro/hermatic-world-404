// Keys as they are written for the tools that press them: `right:120 right+jump:40 :60 use right:@212`.
//
//   right:120      held for so many steps, 120 a second
//   :60            nothing for so long
//   use            tapped
//   right:@212     held until she is in this column of the land
//   :@gate         until this signal of the land is on, or off with `:@!gate`
import { colOf } from '../../src/lands/kit/tiles.js'

/** So long a key is held that is only tapped. */
const tap = 4
/** So long she tries to get somewhere, a minute. */
export const patience = 7200

const her = ['left', 'right', 'up', 'down', 'jump', 'use','tool']

/** `{ keys, ticks, until }` for every part. With `any` the keys of the page are allowed as well. */
export const keysOf = (text = '', any = false) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => {
      const [, names, ticks, until] = /^([^:]*)(?::(?:(\d+)|@(!?[\w-]+)))?$/.exec(part) ?? []
      const keys = names ? names.split('+') : []
      if (names === undefined || (!names && !ticks && !until))
        throw Error(part + ' says neither how long nor until when: right:120, right:@212, :@gate')
      const strange = !any && keys.find((key) => !her.includes(key))
      if (strange) throw Error('There is no key ' + strange + ', only ' + her.join(', '))
      return { keys, ticks: until ? patience : Number(ticks ?? tap), until: until ?? null }
    })

/** Whether it is so far. */
export const arrived = (until, w, h, land) =>
  /^\d+$/.test(until) ? colOf(h.x) - land.col0 === Number(until) : w.meets({ land }, until)

/** What to say when it never was. */
export const never = (until) =>
  /^\d+$/.test(until) ? 'she never came to column ' + until : 'the signal ' + until + ' never came'
