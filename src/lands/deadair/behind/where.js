import { alongOf, lift, sound } from '../../kit/behind/stage.js'
import { channelOf } from '../channels.js'

// Questions everybody behind the land asks.

/** For how many seconds she has been standing. */
export const stood = (it, w) => w.time - it.land.state.moved
/** How a drawing of look/ghosts.js looks just now. */
export const lookOf = (it, w) => (w.on(it.land, 'colour') ? 'colour' : w.reduced ? 'flat' : 'snow')
export const channel = (it) => channelOf(it.land.state)

/** Heard from where it seems to be, but only by whoever can see it: on its own programme and in its own rooms. */
export function heard(it, w, name, more = {}) {
  if (it.shown > 0 && it.near && (it.layer.shows?.(w) ?? 1) > 0) sound(it, w, name, more)
}

/** What lies at a point of an endless strip, in the repetition nearest to the middle of the picture. */
export function onStrip(it, w, [x, y], [wide, high] = [1280, 640]) {
  const { rate, y: floor } = it.layer
  const middle = [alongOf(it, w) * rate, (w.hero.y - lift) * rate]
  const from = y + Math.round(floor * rate)
  return {
    x: x + wide * Math.round((middle[0] - x) / wide),
    y: from + high * Math.round((middle[1] - from) / high),
  }
}

/** The same for a room of the land by its name in the maps. */
export const names = {
  hall: 'The Evening Programme',
  snow: 'First Snow',
  store: 'Moon Store',
  deck: 'The Deck',
  aerials: 'The Aerials',
  standby: 'Please Stand By',
  interval: 'Interval',
  duct: 'The Duct',
}
