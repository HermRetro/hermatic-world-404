import { at } from '../../kit/place.js'
import { keyhole } from '../../kit/parts/instruments/keyhole.js'
import { hand } from '../../kit/parts/loads/holders.js'
import { egg } from '../parts/egg.js'
import { greatBird } from '../parts/greatbird.js'
import { heightAt } from '../parts/hill.js'
import { answers, tinLark } from '../parts/lark.js'
import { xOf } from '../squares.js'

// The Hill Gets Up. A tin lark in the east has a hole for a key, and nobody has heard it for so long that they
// have forgotten what the bird is they live on.

const named = (land, name) => land.things.find((one) => one.name === name)
const sings = (it, w) => named(it.land, 'lark').kind.sing(named(it.land, 'lark'), w)

/** There is a hill again. What lay on the ground meanwhile lies on it now, and not under it. */
function home(it, w) {
  for (const load of it.land.things) {
    if (!load.what || load.gone || load === w.carried || Math.abs(load.y - it.y) > 60) continue
    const y = heightAt(load.x)
    if (y !== null && load.y > y) hand(w, load, load.x, Math.round(y) - 1)
  }
}

export const dawn = [
  at(181, 8, tinLark({ id: 'lark', calls: 'flown' })),
  at(181, 8, keyhole({ id: 'lark-key', up: 16, dx: 4, seconds: 14, again: false, onWound: sings })),
  at(73, 12, greatBird({ id: 'flown', sets: 'flown', landed: home })),
  at(85, 15, egg({ id: 'egg' })),
  at(130, 6, answers({ id: 'answers', on: 'lark', from: xOf(170), to: xOf(74) })),
]
