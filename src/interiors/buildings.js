import { cabin, cabinLife } from './rooms/cabin.js'
import { mill, millLife } from './rooms/mill.js'

export { timber, desk, windowPane, trunk, mural } from './rooms/joinery.js'

export function buildings(b, place, night) {
  if (place.id === 'cabin') cabin(b, place, night)
  else mill(b, place, night)
}

export function buildingLife(b, g, t) {
  if (g.room.place.id === 'cabin') cabinLife(b, g, t)
  else millLife(b, g, t)
}
