// What docs/lands.md promises whoever builds a land: her numbers, the signs, and that no hook or call
// is missing. The numbers are played with keys and compared with the tables of the book.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { lane } from '../helpers/lane.mjs'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../src/lands/kit/parts/loads/stone.js'
import * as tiles from '../../src/lands/kit/tiles.js'

const root = new URL('../../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const book = read('docs/lands.md')
const cells = (line) => {
  const parts = line.split(/(?<!\\)\|/).slice(1, -1)
  return parts.map((cell) => cell.trim())
}
/** The rows of the table whose first heading is `name`. */
function table(name) {
  const lines = book.split('\n')
  const first = lines.findIndex((line) => line.startsWith('|') && cells(line)[0] === name)
  assert.ok(first >= 0, 'docs/lands.md has no table that begins with ' + name)
  const last = lines.findIndex((line, i) => i > first && !line.startsWith('|'))
  return lines.slice(first + 2, last).map(cells)
}

// ---- her numbers

const level = (c, r) => (r >= 20 ? '=' : '.')
const loads = { 'empty hands': null, 'a crate': crate(), 'a stone': stone() }

/** How fast she goes once she goes evenly, in px/s. */
function speed({ h, run }, keys, early = 60) {
  run(keys, early)
  const { x, y } = h
  run(keys, 30)
  return Math.hypot(h.x - x, h.y - y) * 4
}
function jump({ h, run, back }, keys) {
  back()
  const { y } = h
  let [high, ticks] = [0, 0]
  run('jump')
  if (keys) back()
  run(keys, 200, () => {
    high = Math.max(high, y - h.y)
    return ++ticks > 4 && !!h.ground
  })
  return { high, time: ticks / 120 }
}
const pond = (depth) => (c, r) => (r < 20 ? '.' : c < 30 || r >= 20 + depth ? '=' : '~')
const rope = (c, r) => (r >= 36 ? '=' : c === 30 && r > 5 ? '|' : '.')
const lake = (c, r) => (c < 10 ? level(c, r) : r >= 36 ? '=' : r >= 24 ? '~' : '.')
const cliff = (c, r) => (r >= (c < 12 ? 5 : 38) ? '=' : '.')
function falling() {
  const game = lane((c, r) => (r >= 38 ? '=' : '.'), { floor: 38 })
  game.h.y = game.y(3)
  game.h.ground = null
  let fastest = 0
  game.run('', 400, () => {
    fastest = Math.max(fastest, game.h.vy)
    return !!game.h.ground
  })
  return fastest
}
function flying() {
  const game = lane(cliff, { col: 8, floor: 5, gear: ['umbrella'] })
  const { h, run, x } = game
  run('right', 200, () => h.x > x(12) - 4)
  run('right+jump', 130)
  return game
}
function afloat() {
  const game = lane(lake, { col: 5, gear: ['umbrella'] })
  const { h, run, x } = game
  run('right', 200, () => h.x > x(11))
  run('right+jump')
  run('right+jump', 240, () => h.hold)
  run('left', 160)
  run('', 700)
  return speed(game, 'right', 100)
}
function deep(keys) {
  const game = lane(pond(17), { col: 28 })
  game.run('right', 60)
  game.run('down', 150)
  return speed(game, keys, 45)
}
function quiet() {
  const { w, run } = lane(level)
  let ticks = 0
  run('down', 400, () => ++ticks && w.quiet === 1)
  return ticks / 120
}

const numbers = {
  run: () => speed(lane(level), 'right'),
  'run with a crate on her head': () => speed(lane(level, { load: crate() }), 'right'),
  'run with a stone on her head': () => speed(lane(level, { load: stone() }), 'right'),
  'crawl, with or without a load': () => speed(lane(level), 'right+down'),
  'walk while she looks through the handheld': () => {
    const game = lane(level, { gear: ['handheld'] })
    game.run('use', 30)
    return speed(game, 'use+right', 40)
  },
  'wade, one square deep': () => speed(lane(pond(1), { col: 28 }), 'right'),
  swim: () => speed(lane(pond(8), { col: 32 }), 'right', 240),
  'dive with Down': () => deep('down'),
  'rise with Up or Jump': () => deep('up'),
  'climb a rope or a ladder': () => speed(lane(rope, { col: 30, floor: 36 }), 'up', 30),
  'fall, at most': () => falling(),
  'sink under the open umbrella': () => Math.abs(flying().h.vy),
  'drift under it': () => Math.abs(flying().h.vx),
  'paddle in the umbrella on the water': () => afloat(),
  'jump, held; the same with a crate': () => jump(lane(level, { load: crate() }), 'jump').high,
  'jump, tapped': () => jump(lane(level), '').high,
  'jump with a stone': () => jump(lane(level, { load: stone() }), 'jump').high,
  'time of a held jump': () => jump(lane(level), 'jump').time,
  'until the world is quiet when she sits': () => quiet(),
}
// How far a measured number may lie from the one in the book.
const near = { 'px/s': 2, px: 0.6, s: 0.03 }

test('she runs, jumps, swims and climbs as the book says', () => {
  const list = table('her numbers')
  assert.deepEqual(list.map(([name]) => name).sort(), Object.keys(numbers).sort())
  for (const [name, said] of list) {
    const [number, unit] = said.split(' ')
    const found = numbers[name]()
    assert.ok(Math.abs(found - number) <= near[unit], name + ' is ' + found.toFixed(2) + ', not ' + said)
  }
})

// ---- gaps

// On how many pixels of her way she can press Jump and get over; the far side is `rise` squares up.
// She runs for as long each time, only from another place.
function room(gap, rise, load) {
  const step = 2
  const over = (c, r) => (c < 30 ? r >= 20 : c >= 30 + gap && r >= 20 - rise)
  const { h, run, back, x, y } = lane((c, r) => (over(c, r) ? '=' : '.'), { col: 26, load })
  const across = () => h.x > x(30 + gap) - 9
  let all = 0
  for (let at = -32; at <= 24; at += step) {
    back()
    h.x = x(30) + at - 40
    run('right', 24)
    run('right+jump', 150, () => (h.ground && across()) || h.y > y(36))
    if (h.ground && across() && Math.abs(h.y - y(20 - rise)) < 2) all += step
  }
  return all
}
const word = (pixels) => (pixels >= 36 ? 'easy' : pixels >= 16 ? 'hard' : pixels >= 4 ? 'last' : 'no')

test('the gaps are as wide as the book says', () => {
  for (const [side, ...sorts] of table('the far side is')) {
    const [number, way] = side.split(' ')
    const rise = way ? number * (way === 'up' ? 1 : -1) : 0
    for (const [i, said] of sorts.entries()) {
      const [name, load] = Object.entries(loads)[i]
      const [easy, hard, last] = said === 'no' ? [0, 0, 0] : said.split(' / ').map(Number)
      for (const gap of new Set([easy, hard, last, last + 1])) {
        if (!gap) continue
        const told = gap <= easy ? 'easy' : gap <= hard ? 'hard' : gap <= last ? 'last' : 'no'
        const pixels = room(gap, rise, load)
        // Where exactly she stands when a run begins shifts it by a few.
        const about = [-4, 0, 4].map((few) => word(pixels + few))
        assert.ok(about.includes(told), [side, name, gap + ' wide', told, pixels + ' px'].join(', '))
      }
    }
  }
})

// ---- limits

const any = (list, test) => list.some(test)
const wall = (load) => (n) => {
  const game = lane((c, r) => (r >= (c < 30 ? 20 : 20 - n) ? '=' : '.'), { col: 27, load })
  return any([0, 10, 20, 30], (ticks) => {
    game.back()
    game.run('right', ticks)
    game.run('right+jump', 120)
    return game.up() > n * 16 - 2
  })
}
function boards(n) {
  const game = lane((c, r) => (r >= 20 ? '=' : r === 20 - n ? '-' : '.'))
  game.run('jump', 120)
  return game.up() > n * 16 - 2
}
function thorns(n) {
  const game = lane((c, r) => (r >= 20 ? '=' : r === 19 && c >= 30 && c < 30 + n ? '^' : '.'))
  const { h, run, back, x, events } = game
  return any([-20, -17, -14, -11, -9], (at) => {
    back()
    events.length = 0
    h.x = x(30) + at - 40
    run('right', 24)
    run('right+jump', 150, () => h.ground)
    run('', 90)
    return !events.includes('rewind') && h.x > x(30 + n)
  })
}
function hanging(n) {
  const game = lane((c, r) => (r >= 36 ? '=' : c === 20 && r > 5 && r < 36 - n ? '|' : '.'), {
    floor: 36,
  })
  game.run('jump+up', 90, () => game.h.hold)
  return !!game.h.hold
}
function ropes(n) {
  const draw = (c, r) => (r >= 36 ? '=' : (c === 30 || c === 30 + n) && r > 3 && r < 33 ? '|' : '.')
  const { h, run, x } = lane(draw, { col: 30, floor: 36 })
  run('jump+up', 60, () => h.hold)
  run('up', 120)
  const { y } = h
  run('right+jump')
  run('right+up+jump', 150, () => h.hold && h.x > x(30) + n * 8)
  return !!h.hold && h.x > x(30) + n * 8 && h.y <= y
}
function ashore(n) {
  const draw = (c, r) => (r < 20 - (c >= 50 ? n : 0) ? '.' : c < 30 || c >= 50 || r >= 28 ? '=' : '~')
  const { h, run, back, x, up } = lane(draw, { col: 45, floor: 21 })
  return any([9, 12, 18, 24], (before) => {
    back()
    h.x = x(50) - before
    run('', 500)
    run('right+jump', 90, () => h.ground && h.x > x(50))
    return !!h.ground && up() > n * 16 - 2
  })
}
const ways = [
  ['right', null],
  ['right+down', null],
  ['right', crate()],
]
const step = (n) =>
  ways.every(([keys, load]) => {
    const { run, up } = lane((c, r) => (r >= (c >= 30 ? 20 - n : 20) ? '=' : '.'), { col: 27, load })
    run(keys, 200)
    return up() === n * 16
  })
const under = (keys, gear) => (n) => {
  const game = lane((c, r) => (r >= 20 || (c > 24 && r < 20 - n) ? '=' : '.'), { gear })
  game.run(keys, 300)
  return game.h.x > game.x(30)
}
function canopy(n) {
  const { w, run } = lane((c, r) => (r >= 20 || r < 20 - n ? '=' : '.'), { gear: ['umbrella'] })
  run('up', 60)
  return w.gear.tools.umbrella.open === 1
}
// She lets go of Jump and presses it again at the top, which opens the umbrella at once.
const leap = (rise) => (n) => {
  const draw = (c, r) => ((c < 30 ? r >= 20 : c >= 30 + n && r >= 20 - rise) ? '=' : '.')
  const { h, run, back, x, up } = lane(draw, { col: 26, gear: ['umbrella'] })
  return any([8, 12, 16, 20], (at) => {
    back()
    h.x = x(30) + at - 40
    run('right', 24)
    run('right+jump', 44)
    run('right')
    run('right+jump', 400, () => h.ground)
    return h.x > x(30 + n) - 9 && Math.abs(up() - rise * 16) < 2
  })
}

const limits = {
  'a step she walks up, also crawling or with a load': step,
  'a wall she jumps up, in squares': wall(crate()),
  'the same with a stone on her head': wall(stone()),
  'boards overhead she jumps up through': boards,
  'thorns on the floor she jumps over': thorns,
  'a rope that ends so many squares over the floor': hanging,
  'from one rope to the next and no lower, in columns': ropes,
  'out of the water onto a ledge above it': ashore,
  'open rows she walks through': under('right'),
  'open rows she crawls through': under('right+down'),
  'open rows in which the umbrella opens': canopy,
  'a leap with the umbrella, level': leap(0),
  'the same onto a ledge 2 squares higher': leap(2),
}

test('what she can just do and just not do is what the book says', () => {
  const list = table('limits')
  assert.deepEqual(list.map(([name]) => name).sort(), Object.keys(limits).sort())
  for (const [name, most, least] of list) {
    assert.ok(limits[name](+most), name + ': ' + most + ' should work')
    assert.ok(!limits[name](+least), name + ': ' + least + ' should not work')
  }
  assert.ok(wall(null)(3) && !wall(null)(4), 'with empty hands she gets up the same wall')
})

// ---- the signs

function square(sign) {
  const row = sign.repeat(tiles.wide)
  const { bits, stuff, lean } = tiles.sheetOf(
    [{ at: [0, 0], map: Array(tiles.tall).fill(row) }],
    'signs',
  )
  const is = (name) => (bits[0] & tiles[name]) > 0
  if (lean[0]) return ['slope', stuff[0], lean[0] > 0 ? 'right' : 'left'].join(' ')
  const words = ['veil', 'hidden', 'water', 'climb', 'thorn'].filter(is)
  if (is('ledge')) words.push('boards')
  if (is('air')) words.push('air')
  if (is('solid')) words.push('solid', stuff[0] === tiles.nothing ? 'nothing' : stuff[0])
  return words.join(' ') || 'open'
}

test('the book lists every sign of a map and what it is', () => {
  const said = new Map()
  for (const [signs, squares] of table('sign')) {
    const list = squares.split(' · ')
    for (const [i, one] of signs.split(' ').entries())
      said.set(one.replace(/`/g, '').replace('\\|', '|'), list[i])
  }
  // Every sign on a keyboard; letters and digits belong to things, and a map cannot begin with a blank.
  for (let code = 33; code < 127; code++) {
    const sign = String.fromCharCode(code)
    if (/[a-zA-Z0-9]/.test(sign)) continue
    let found
    try {
      found = square(sign)
    } catch {
      // The kit does not know it.
    }
    assert.equal(said.get(sign), found, 'the sign ' + sign)
  }
})

// ---- hooks and calls

const files = (folder) =>
  readdirSync(new URL(folder, root), { recursive: true })
    .filter((name) => name.endsWith('.js'))
    .map((name) => folder + '/' + name)
/** The rules of a file without its comments and texts. */
const code = (path) =>
  read(path)
    .replace(/\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/g, '')
    .replace(/'[^'\n]*'|`[^`]*`/g, "''")
const used = (paths, pattern) => {
  const names = new Map()
  for (const path of paths) for (const [, name] of code(path).matchAll(pattern)) names.set(name, path)
  return names
}
const kit = files('src/lands/kit')
const parts = [
  ...kit.filter((path) => /kit\/(parts|behind)\//.test(path)),
  ...files('src/lands/stops'),
  ...files('tests/lands/benches'),
]
// Between two parts of the kit and nobody else's business: what the far places agree on among
// themselves, the small picture a view is painted from, and what the boat calls to move her itself.
const inner = new Set(['stilt', 'oldWorld', 'forces', 'raise'])
// What walking and winding back remember about her.
const hers = new Set(['firm', 'through', 'carried'])

const missing = (names, told) =>
  [...names].filter(([name]) => !told.test(name)).map(([name, path]) => name + ' in ' + path)
const named = (list) => ({ test: (name) => list.has(name) })
const inBook = (pattern) => new Set([...book.matchAll(pattern)].map(([, name]) => name))

test('the book names every hook the kit asks a kind for', () => {
  const asked = used([...kit, 'src/lands/scene.js', 'src/lands/map.js'], /\bkind\??\.(\w+)/g)
  assert.deepEqual(missing(asked, named(inBook(/`(\w+)[`(:]/g))), [])
})

test('the book names every call and field of the world, of her and of her tools that parts use', () => {
  const calls = used(parts, /\bw\.(\w+)/g)
  for (const name of inner) calls.delete(name)
  assert.deepEqual(missing(calls, named(inBook(/\bw\.(\w+)/g))), [])
  for (const pattern of [/\bw\.((?:plane|sky)\.\w+)/g, /\bw\.hero\??\.(\w+)/g]) {
    const told = pattern.source.includes('hero') ? /\bh\.(\w+)/g : pattern
    assert.deepEqual(missing(used(parts, pattern), named(inBook(told))), [])
  }
  const tools = used(parts, /\bw\.gear\.tools\.(\w+\.\w+)/g)
  assert.deepEqual(
    missing(tools, named(inBook(/\b((?:carry|stick|handheld|cable|umbrella)\.\w+)/g))),
    [],
  )
  const fields = new Map([...used(parts, /\bh\.(\w+)/g)].filter(([name]) => !hers.has(name)))
  assert.deepEqual(missing(fields, named(inBook(/\bh\.(\w+)/g))), [])
})

test('the book names nothing that is not there', () => {
  const { w } = lane(level)
  // Set by whoever needs them, so they are not there from the beginning.
  const later = new Set(['beside', 'game'])
  for (const name of inBook(/\bw\.(\w+)/g))
    assert.ok(later.has(name) || name in w, 'there is no w.' + name)
  for (const [, part, name] of book.matchAll(/\bw\.(plane|sky|gear)\.(\w+)/g))
    assert.ok(name in w[part], 'there is no w.' + part + '.' + name)
  for (const [, tool, name] of book.matchAll(/\b(carry|stick|handheld|cable|umbrella)\.(\w+)/g))
    assert.ok(name in w.gear.tools[tool], 'there is no ' + tool + '.' + name)
  const from = ['', 'src/lands/', 'src/lands/kit/', 'src/lands/kit/parts/']
  for (const name of inBook(/`((?:\w+\/)+[\w-]+\.m?js)`/g))
    assert.ok(
      any(from, (at) => existsSync(new URL(at + name, root))),
      'there is no ' + name,
    )
})

test('the book stays short enough to be read by everybody', () => {
  assert.ok(book.split('\n').length <= 351, 'docs/lands.md may have 350 lines')
})

test('docs/code.md has a line for every folder', () => {
  const told = read('docs/code.md')
  const folders = (at) =>
    readdirSync(new URL(at, root), { withFileTypes: true })
      .filter((one) => one.isDirectory())
      .map((one) => [one.name, at])
  const kept = [
    'src/',
    'src/lands/',
    'src/lands/kit/',
    'src/lands/kit/parts/',
    'src/trails/',
    'tests/',
    'tools/',
  ]
  assert.deepEqual(missing(kept.flatMap(folders), { test: (name) => told.includes(name + '/') }), [])
})

test('docs/code.md says what each bench is for', () => {
  const told = read('docs/code.md').split('## The benches')[1]
  const benches = files('tests/lands/benches').map((path) => path.split('/').pop().slice(0, -3))
  assert.deepEqual(
    missing(
      benches.map((name) => [name, 'bench']),
      { test: (name) => told.includes('`' + name + '`') },
    ),
    [],
  )
})
