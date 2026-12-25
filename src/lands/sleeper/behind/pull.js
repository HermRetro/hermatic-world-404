import { go, lineOf, stop } from '../line.js'

// The great arrow comes to one of the red cords and presses, and the country stands for three seconds, though
// nobody has pulled.
const holds = 3

/** Where the handle of the nearest cord is. */
export function pullOf(land, { hero }) {
  const near = (it) => Math.abs(it.x - hero.x)
  const cords = land.things.filter((it) => it.name?.startsWith('cord-'))
  const [{ x, y, carriage }] = cords.sort((a, b) => near(a) - near(b))
  return { x, y: y - 8, carriage, col: Math.floor((x - land.left) / 16) }
}

export function pull(land, w) {
  const arrow = land.state.behind.close.find((it) => it.name === 'cursor')
  const { state } = land
  if (arrow.here && arrow.pressed && !arrow.pulled) {
    arrow.pulled = true
    const { col, carriage } = arrow.hint
    if (lineOf(land).speed) stop(land, { id: 'cursor', col, carriage, at: w.time })
  }
  if (state.stop?.id === 'cursor' && !lineOf(land).speed) {
    state.stop.stood ??= w.time
    if (w.time - state.stop.stood > holds) go(land)
  }
}
