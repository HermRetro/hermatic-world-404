import { plain } from '../../kit/text/letters.js'

/** The letters she reads by, each as rows of signs, seven high without their tails. */
export const letters = new Map(
  plain.flatMap(([names, drawn]) => {
    const rows = drawn.replace(/^\n/, '').split('\n')
    const from = [
      0,
      ...[...rows[0]].flatMap((_, x) => (rows.every((row) => row[x] === ' ') ? [x + 1] : [])),
    ]
    return [...names].map((name, n) => [
      name,
      rows.slice(0, 7).map((row) => row.slice(from[n], (from[n + 1] ?? row.length + 1) - 1)),
    ])
  }),
)

/** A letter turned by quarters: the heap has them lying on every side. */
export function lying(name, quarters) {
  let rows = letters.get(name)
  for (let n = 0; n < quarters; n++) {
    const old = rows
    rows = [...old[0]].map((_, c) =>
      old
        .map((row) => row[c])
        .reverse()
        .join(''),
    )
  }
  return rows
}
