import underside from '../../src/lands/underside/index.js'

const [left, top] = underside.at
export const cols = 160
export const rows = 60
export const x = (col) => left + 16 * col + 8
export const y = (row) => top + 16 * row
export const col = (h) => (h.x - left) / 16
export const row = (h) => (h.y - top) / 16

// Places nobody gets to with nothing in her hands, as the squares she would stand in: left, top, right, bottom.
// explore.mjs also walks through the false rock before the fire nobody lit: it does not know a wall that is only
// there for whoever flies. That she stays out is tried with real keys in underside.test.mjs.
const shut = {
  "Ren's shelf and the hill beside it, for whoever comes with a splash": [2, 9, 37, 17],
  'the floor of the garden, for the same': [103, 0, 118, 4],
  "the ticket's shelf and its niche, for whoever is light": [118, 22, 126, 28],
}
const shutTurned = {
  'behind the great square': [66, 9, 72, 12],
  'the garden': [103, 0, 118, 5],
  "the roof of the lake's dome": [96, 14, 118, 24],
  'the underside of the pier': [87, 46, 94, 46],
}
const within = ([l, t, r, b], c, line) => c >= l && c <= r && line >= t && line <= b
export function unreached({ goal, reached, over, overhead, brushed }) {
  const names = new Set()
  const others = []
  for (const turned of [false, true]) {
    const [wanted, got, list] = turned ? [over, overhead, shutTurned] : [goal, reached, shut]
    for (let i = 0; i < wanted.length; i++) {
      if (!wanted[i] || got[i] || brushed[i]) continue
      const [c, r] = [i % cols, Math.floor(i / cols)]
      const name = Object.keys(list).find((one) => within(list[one], c, r))
      if (name) names.add(name)
      // In the night water nobody hangs from anything, and a single square is the end of a floor.
      else if (!(turned && r > 50)) others.push([c, r, turned])
    }
  }
  const lone = ([c, r, t]) =>
    others.filter(([a, b, s]) => s === t && Math.abs(a - c) < 2 && Math.abs(b - r) < 2).length < 3
  return {
    names: [...names].sort(),
    others: others.filter((one) => !lone(one)).map(([c, r, t]) => c + ',' + r + (t ? ' turned' : '')),
  }
}
export const lostIn = ({ lost }) =>
  lost.map(({ i, turned }) => (i % cols) + ',' + Math.floor(i / cols) + (turned ? ' turned' : ''))
export const all = [...Object.keys(shut), ...Object.keys(shutTurned)].sort()

// There is so much to try here that she needs longer. Stopped too early she has not found the way out everywhere.
export const seconds = 900
