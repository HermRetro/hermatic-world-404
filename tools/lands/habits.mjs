// What somebody does who has no idea what anything is for: the habits of roam.mjs, each a few strokes long.

/** Chance that comes out the same for the same seed. */
export function dice(seed) {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let n = Math.imul(state ^ (state >>> 15), 1 | state)
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    ticks: (a, b) => a + next() * (b - a),
    /** One of a list of `[how often, what]`. */
    pick(list) {
      let left = next() * list.reduce((sum, [often]) => sum + often, 0)
      return list.find(([often]) => (left -= often) < 0)?.[1] ?? list.at(-1)[1]
    },
  }
}

// `[keys, steps]` for each stroke. A tap of Down drops her through boards, held it sits her down or lets her
// crawl, and only after a while in peace do some things come out.
const usual = [
  [30, (r, way) => [[[way], r.ticks(30, 200)]]],
  [26, (r, way) => [[[way, 'jump'], r.ticks(8, 60)]]],
  [7, (r) => [[['use'], r.ticks(2, 4)]]],
  [3, (r) => [[['use'], r.ticks(40, 300)]]],
  [5, (r, way) => [[['use', way], r.ticks(20, 120)]]],
  [4, () => [[['down'], 3]]],
  [3, (r) => [[['down'], r.ticks(60, 400)]]],
  [1, (r) => [[['down'], r.ticks(600, 1000)]]],
  [3, (r, way) => [[['down', way], r.ticks(30, 200)]]],
  [2, (r) => [[['down', 'jump'], r.ticks(4, 40)]]],
  [6, (r) => [[['up'], r.ticks(3, 260)]]],
  [3, (r) => [[['jump'], r.ticks(4, 40)]]],
  [3, (r) => [[[], r.ticks(20, 160)]]],
]
const carrying = [
  [4, () => [[['use'], 2]]],
  [3, () => [[['down', 'use'], 3]]],
  [3, () => [[['up', 'use'], 3]]],
  [4, (r, way) => [[[way], r.ticks(40, 90)], [[way, 'use'], 2]]], // prettier-ignore
]
// The cable is thrown up or ahead and climbed, the umbrella opens in a second jump, the handheld is turned.
const holding = {
  cable: [
    [3, () => [[['up', 'use'], 3]]],
    [3, (r, way) => [[['use'], 3], [['up'], r.ticks(20, 120)], [[way], r.ticks(30, 120)], [['jump'], 6]]], // prettier-ignore
  ],
  umbrella: [
    [4, (r, way) => [[[way, 'jump'], 30], [[way], 4], [[way, 'jump'], r.ticks(40, 260)]]], // prettier-ignore
    [2, (r, way) => [[['jump'], 30], [[], 4], [['jump', way], r.ticks(20, 80)], [['down', way], 3]]], // prettier-ignore
  ],
  handheld: [
    [2, (r, way) => [[['use'], r.ticks(60, 200)], [[way], r.ticks(40, 200)]]], // prettier-ignore
    [2, (r) => [[['use'], r.ticks(60, 90)], [['up'], 3], [['down'], 3], [['use'], 2]]], // prettier-ignore
  ],
}

/**
 * What she does next, as strokes of `{ keys, ticks }`. She keeps her direction for a while and tries whatever
 * is in reach; `carried` whether something is on her head, `gear` the tools she has.
 */
export function whim(roll, { way, reaches, carried, gear }) {
  if (reaches && roll.next() < 0.6) return [{ keys: ['use'], ticks: roll.next() < 0.7 ? 2 : 90 }]
  const habits = [...usual, ...(carried ? carrying : gear.flatMap((name) => holding[name] ?? []))]
  return roll
    .pick(habits)(roll, way)
    .map(([keys, ticks]) => ({ keys, ticks: Math.round(ticks) }))
}
