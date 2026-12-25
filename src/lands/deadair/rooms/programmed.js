import { patchOf, rowsOf } from '../../kit/tiles.js'

/** The four programmes in the order of the knob. The first is the page of the land that needs no name. */
export const programmes = ['now', 'serial', 'nature', 'quiz']

/**
 * A room of Dead Air. `map` is what stands on every channel, `shows` what each programme adds to it: `weather`,
 * `serial`, `nature`, `quiz`, `fifth`, and `then` for the old page, where nothing is on.
 */
export function programmed({ map, shows = {}, ...room }) {
  const iron = rowsOf(map)
  const page = (name) => {
    const rows = iron.map((row) => [...row])
    const { at = [0, 0], map: figure = [] } = shows[name] ?? {}
    for (const [j, row] of patchOf(figure).entries())
      for (const [i, sign] of [...row].entries()) if (sign !== ' ') rows[at[1] + j][at[0] + i] = sign
    return rows.map((row) => row.join(''))
  }
  if (!Object.keys(shows).length) return { ...room, map: iron }
  // No letters stand on a page, so what stands in the map is open there.
  const plain = (name) => [
    { at: [0, 0], map: page(name).map((row) => row.replace(/[a-zA-Z0-9]/g, ' ')) },
  ]
  return {
    ...room,
    map: page('weather'),
    pages: Object.fromEntries([...programmes.slice(1), 'fifth'].map((name) => [name, plain(name)])),
    then: plain('then'),
  }
}
