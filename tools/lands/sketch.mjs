// Carves caves, halls and shafts into the text maps of rooms, so a land starts out round and
// uneven instead of boxed. Draw with it, print the rooms, and go on by hand in the text.
//
//   import { sketch } from '<repo>/tools/lands/sketch.mjs'
//   const s = sketch(4, 5, { seed: 7 })                  // rooms across and down, all rock
//   s.cave([[4, 14], [18, 12], [36, 15]], { high: 6 })   // the floor she walks, and its headroom
//   s.hall([44, 22, 76, 56], { rough: 2 })               // a large space: left, top, right, bottom
//   s.shaft([[60, 12], [62, 24]], { wide: 4 })
//   s.shelf(44, 52, 40, { thick: 2 })                    // rock back into the open, flat on top
//   s.boards(70, 78, 44).rope(66, 24, 40).pool(20, 30, 16)
//   s.on('a', 12)                                        // a letter on the floor under row 0
//   s.on('b', 50, 30)                                    // on the first floor below row 30
//   console.log(s.text(1, 0))                            // one room, with a ruler beside it
//   writeFileSync('draft.txt', s.all())                  // all rooms that are not solid rock
//
// Squares are counted from the land's corner. Later strokes win. Everything repeats exactly for
// the same seed.

const wide = 40
const tall = 20

export function sketch(across, down, { seed = 1, rock = '#' } = {}) {
  const cols = across * wide
  const rows = down * tall
  const grid = Array.from({ length: rows }, () => Array(cols).fill(rock))
  let state = seed * 2654435761
  const chance = () => {
    state = (Math.imul(state ^ (state >>> 15), 2246822519) + 0x9e3779b9) | 0
    return ((state ^ (state >>> 13)) >>> 0) / 4294967296
  }
  const inside = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows
  const at = (c, r) => (inside(c, r) ? grid[r][c] : rock)
  const set = (sign, c, r) => {
    if (inside(c, r)) grid[r][c] = sign
  }
  const isRock = (c, r) => '#&@=%+'.includes(at(c, r))

  // A line that wanders by one step at a time and never stays level for long.
  function wander(length, amount) {
    const line = []
    let level = 0
    let stay = 2 + Math.floor(chance() * 4)
    for (let n = 0; n < length; n++) {
      if (stay-- <= 0 && amount) {
        const up = level >= amount ? -1 : level <= -amount ? 1 : chance() < 0.5 ? -1 : 1
        level += up
        stay = 1 + Math.floor(chance() * 6)
      }
      line.push(level)
    }
    return line
  }

  // Straight between the points, one square at a time.
  function between(points) {
    const line = []
    for (let n = 1; n < points.length; n++) {
      const [c0, r0] = points[n - 1]
      const [c1, r1] = points[n]
      const steps = Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0), 1)
      for (let i = n === 1 ? 0 : 1; i <= steps; i++)
        line.push([Math.round(c0 + ((c1 - c0) * i) / steps), Math.round(r0 + ((r1 - r0) * i) / steps)])
    }
    return line
  }

  const api = {
    cols,
    rows,
    at,
    /** One sign, or a block of them. */
    put(sign, c0, r0, c1 = c0, r1 = r0) {
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) set(sign, c, r)
      return api
    },
    /**
     * A passage. The points say where her feet go: the row of the ground under them. `high` is the
     * open space above, `rough` how far roof and floor wander, `bumps` lets the floor roll too.
     */
    cave(points, { high = 5, rough = 1, bumps = rough > 0, sign = '.' } = {}) {
      const floor = new Map()
      for (const [c, r] of between(points)) floor.set(c, r)
      const columns = [...floor.keys()].sort((a, b) => a - b)
      const roof = wander(columns.length, rough)
      const roll = wander(columns.length, bumps ? 1 : 0)
      let last = null
      for (const [n, c] of columns.entries()) {
        // The ends stay where they were asked to be, so passages meet.
        const calm = n < 2 || n > columns.length - 3
        let ground = floor.get(c) + (calm ? 0 : roll[n])
        if (last !== null) ground = Math.max(last - 1, Math.min(last + 1, ground))
        last = ground
        const top = floor.get(c) - high + (calm ? 0 : roof[n])
        for (let r = Math.min(top, ground - 3); r < ground; r++) set(sign, c, r)
      }
      return api
    },
    /** A large space with uneven walls and roof. Its floor rolls by one unless `flat`. */
    hall([left, top, right, bottom], { rough = 2, flat = false, sign = '.', round = 3 } = {}) {
      const width = right - left + 1
      const roof = wander(width, rough)
      const ground = wander(width, flat ? 0 : 1)
      const side = () => wander(bottom - top + 1, rough).map((n) => Math.round((n + rough) / 2))
      const west = side()
      const east = side()
      for (let c = left; c <= right; c++) {
        // Corners are never square.
        const edge = Math.min(c - left, right - c)
        const drop = edge < round ? round - edge : 0
        const from = top + roof[c - left] + drop
        const to = bottom - ground[c - left] - (edge < 1 && !flat ? 1 : 0)
        for (let r = from; r <= to; r++) {
          const n = Math.max(0, Math.min(west.length - 1, r - top))
          if (c - left < west[n] || right - c < east[n]) continue
          set(sign, c, r)
        }
      }
      return api
    },
    /** A way down. The points are its middle. */
    shaft(points, { wide: width = 4, rough = 1, sign = '.' } = {}) {
      const line = between(points)
      const west = wander(line.length, rough)
      const east = wander(line.length, rough)
      for (const [n, [c, r]] of line.entries()) {
        const from = c - Math.floor(width / 2) - Math.max(0, west[n])
        for (let i = from; i < c + Math.ceil(width / 2) + Math.max(0, east[n]); i++) set(sign, i, r)
      }
      return api
    },
    /** A round hole or a niche. */
    bubble(c, r, rx, ry = rx, sign = '.') {
      for (let j = -ry; j <= ry; j++)
        for (let i = -rx; i <= rx; i++)
          if ((i / (rx + 0.4)) ** 2 + (j / (ry + 0.4)) ** 2 <= 1) set(sign, c + i, r + j)
      return api
    },
    /** Rock standing in the open, ragged below, thinner towards a free end. Long ones roll on top. */
    shelf(c0, c1, r, { thick = 2, sign = rock, ragged = true, roll = c1 - c0 > 7 } = {}) {
      const depth = wander(c1 - c0 + 1, ragged ? 1 : 0)
      const swell = wander(c1 - c0 + 1, roll ? 1 : 0)
      for (let c = c0; c <= c1; c++) {
        if (swell[c - c0] > 0 && c > c0 + 1 && c < c1 - 1) set(sign, c, r - 1)
        const free = Math.min(isRock(c0 - 1, r) ? 9 : c - c0, isRock(c1 + 1, r) ? 9 : c1 - c)
        const below = Math.max(1, Math.min(thick + depth[c - c0], free + 1))
        for (let n = 0; n < below; n++) set(sign, c, r + n)
      }
      return api
    },
    /** A pillar from roof to floor, waisted in the middle. */
    pillar(c, r0, r1, { wide: width = 4, waist = 1, sign = rock } = {}) {
      const length = r1 - r0
      for (let r = r0; r <= r1; r++) {
        const end = Math.min(r - r0, r1 - r)
        const slim = end > length / 5 ? waist : end > length / 10 ? Math.floor(waist / 2) : 0
        for (let i = slim; i < width - slim; i++) set(sign, c - Math.floor(width / 2) + i, r)
      }
      return api
    },
    /** Steps of one square, up or down, solid below. */
    stairs(c0, r0, c1, r1, { sign = '=', deep = 2 } = {}) {
      for (const [c, r] of between([
        [c0, r0],
        [c1, r1],
      ])) {
        for (let n = 1; n <= 4; n++) if (isRock(c, r - n)) set('.', c, r - n)
        for (let n = 0; n < deep; n++) set(sign, c, r + n)
      }
      return api
    },
    boards(c0, c1, r, sign = '-') {
      return api.put(sign, c0, r, c1, r)
    },
    rope(c, r0, r1, sign = '|') {
      return api.put(sign, c, r0, c, r1)
    },
    ladder(c, r0, r1) {
      return api.put('$', c, r0, c, r1)
    },
    /** A bowl in the floor with water up to `r`, held by rock on both sides. */
    pool(c0, c1, r, { deep = 3 } = {}) {
      const middle = (c0 + c1) / 2
      const half = (c1 - c0) / 2 + 0.5
      for (let c = c0; c <= c1; c++) {
        const depth = Math.max(1, Math.round(deep * Math.sqrt(1 - ((c - middle) / half) ** 2)))
        for (let n = 0; n < depth; n++) set('~', c, r + n)
      }
      for (const c of [c0 - 1, c1 + 1])
        for (let n = 0; n < 4 && !isRock(c, r + n); n++) set(rock, c, r + n)
      return api
    },
    /** Open squares of an area become air, thorns, water: whatever `sign` is. */
    turn(sign, c0, r0, c1, r1, from = '.') {
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) if (at(c, r) === from) set(sign, c, r)
      return api
    },
    /** The row of the first floor at or below `from`. */
    floor(c, from = 0) {
      let r = from
      while (r < rows && isRock(c, r)) r++
      while (r < rows && !isRock(c, r) && !'-_'.includes(at(c, r))) r++
      return r
    },
    /** A named thing standing on the first floor below `from`. */
    on(sign, c, from = 0) {
      set(sign, c, api.floor(c, from) - 1)
      return api
    },
    /** Takes away lone teeth and holes, and slits nobody could use. */
    tidy() {
      for (let pass = 0; pass < 2; pass++)
        for (let r = 1; r < rows - 1; r++)
          for (let c = 1; c < cols - 1; c++) {
            const sides = [isRock(c - 1, r), isRock(c + 1, r), isRock(c, r - 1), isRock(c, r + 1)]
            const count = sides.filter(Boolean).length
            if (at(c, r) === rock && count < 2) set(at(c, r - 1) === rock ? '.' : at(c, r - 1), c, r)
            if (at(c, r) === '.' && count === 4) set(rock, c, r)
          }
      return api
    },
    room(i, j, w = 1, h = 1) {
      return grid
        .slice(j * tall, (j + h) * tall)
        .map((row) => row.slice(i * wide, (i + w) * wide).join(''))
    },
    /** A room with a ruler: columns above, rows at the side, both counted inside the room. */
    text(i, j, w = 1, h = 1) {
      const width = w * wide
      const tens = Array.from({ length: width }, (_, c) => (c % 10 ? ' ' : String((c / 10) % 10))).join(
        '',
      )
      const ones = Array.from({ length: width }, (_, c) => c % 10).join('')
      const lines = api.room(i, j, w, h).map((row, r) => String(r).padStart(2) + ' ' + row)
      return [`room ${i},${j}`, '   ' + tens, '   ' + ones, ...lines].join('\n')
    },
    all() {
      const parts = []
      for (let j = 0; j < down; j++)
        for (let i = 0; i < across; i++) {
          const lines = api.room(i, j)
          if (lines.some((row) => row !== rock.repeat(wide)))
            parts.push(`// ${i},${j}\n` + lines.join('\n'))
        }
      return parts.join('\n\n') + '\n'
    },
  }
  return api
}
