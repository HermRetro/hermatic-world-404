// The guide for whoever builds a land: docs/parts.md has a line for every ready part, every line leads to a
// heading, and what the chapters say of files, names and options is true.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { looks } from '../../src/lands/kit/parts/folk/index.js'
import { places } from '../../src/lands/places.js'
import { optionsOf } from '../../tools/lands/faults/code.mjs'
import { open } from '../helpers/land.mjs'
import bench from './benches/guide.js'

const root = new URL('../../', import.meta.url)
const kit = new URL('src/lands/kit/', root)
const read = (path) => readFileSync(new URL(path, root), 'utf8')

const chapters = readdirSync(new URL('docs/parts/', root)).map((name) => 'docs/parts/' + name)
const guide = ['docs/lands.md', 'docs/tools.md', 'docs/parts.md', ...chapters]
const texts = new Map([...guide, 'docs/code.md'].map((path) => [path, read(path)]))

/** The text of a page without what stands in its examples. */
const prose = (text) => text.replace(/^```[^]*?^```$/gm, '')
const headings = (path) => [...prose(texts.get(path)).matchAll(/^#+ (.*)$/gm)].map(([, title]) => title)
// How a heading is called in a link.
const anchor = (title) =>
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_ -]/gu, '')
    .replaceAll(' ', '-')

// ---- links

test('Every link of the guide leads to a page and to a heading on it', () => {
  const lost = []
  for (const [path, text] of texts)
    for (const [, target] of prose(text).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^https?:/.test(target)) continue
      const [file, name] = target.split('#')
      const page = file ? new URL(file, new URL(path, root)) : new URL(path, root)
      const at = fileURLToPath(page).slice(fileURLToPath(root).length)
      if (!existsSync(page)) lost.push(path + ': ' + target)
      else if (name && !(texts.has(at) && headings(at).some((title) => anchor(title) === name)))
        lost.push(path + ': ' + target)
    }
  assert.deepEqual(lost, [])
})

// ---- every part has its line and its heading

const filesIn = (folder) =>
  readdirSync(new URL(folder, kit), { recursive: true })
    .filter((name) => name.endsWith('.js'))
    .map((name) => folder + name.replaceAll('\\', '/'))
const named = (list) => list.split(',').map((one) => one.trim().split(' as ').at(-1))
/** What a file gives to others: made in it, and passed on from another file. */
function given(file) {
  const code = readFileSync(new URL(file, kit), 'utf8')
  const own = [...code.matchAll(/^export (?:async )?(?:function\*?|const|let|class) (\w+)/gm)]
  const passed = [...code.matchAll(/^export \{([^}]*)\}/gm)]
  return {
    code,
    own: own.map(([, name]) => name),
    passed: passed.flatMap(([, list]) => named(list)).filter(Boolean),
  }
}
const kitchen = new Map(filesIn('').map((file) => [file, given(file)]))

// Files and names that parts are made of. A land has no need of them, or finds them in the text of a chapter.
const inner = new Set(
  `behind/director.js behind/stage.js paint/ball.js paint/borders.js paint/cells.js paint/country.js paint/dark.js
  paint/flood.js paint/handset.js paint/hems.js paint/joint.js paint/key.js paint/leaves.js paint/oldpage.js paint/openings.js
  paint/patience.js paint/raster.js paint/sealed.js paint/shaded.js paint/skies.js paint/squares.js paint/stuffs.js
  paint/upended.js parts/creatures/climb.js parts/creatures/stroller.js parts/creatures/wings.js
  parts/finds/curios.js parts/finds/treasures.js parts/finds/weathers.js parts/fire/flames.js
  parts/instruments/singers.js parts/lamps/looks.js parts/loads/ground.js parts/loads/lent.js
  parts/loads/pile.js parts/loads/roll.js parts/loads/tumble.js parts/movers/machinery.js
  parts/pieces/frame.js parts/rides/art.js parts/rides/rails.js parts/sockets/looks.js
  parts/sockets/pipe.js parts/squares/company.js parts/squares/faces.js parts/squares/flight.js
  parts/squares/gold.js parts/squares/great-hole.js parts/squares/kind.js parts/squares/listed.js
  parts/squares/moods.js parts/squares/moonrise.js parts/squares/show.js parts/tapes/choirs.js
  parts/travel/burrow.js parts/travel/cloud.js parts/travel/coach.js parts/travel/ferry-balloon.js
  parts/travel/molecart.js parts/water/sides.js screen/area.js screen/fog.js screen/index.js
  screen/past.js screen/plain.js screen/shader.js screen/strips.js
  backdrop mousePoses waters oddCount squareAt rightIn grain living`.split(/\s+/),
)
const imports = [...kitchen].flatMap(([file, { code }]) =>
  [...code.matchAll(/^import \{([^}]*)\} from '(\.[^']+)'/gm)].flatMap(([, list, from]) =>
    list
      .split(',')
      .map((one) => new URL(from, new URL(file, kit)).href + ' ' + one.trim().split(' as ')[0]),
  ),
)
const used = new Set(imports)

/** Whatever a land may put into its rooms or its look. */
function makers() {
  const found = []
  for (const folder of ['parts/', 'behind/', 'paint/', 'screen/'])
    for (const file of filesIn(folder)) {
      if (inner.has(file) || /^parts\/folk\/|\/(art|ears)\//.test(file)) continue
      const { own, passed } = kitchen.get(file)
      const itself = file
        .slice(file.lastIndexOf('/') + 1, -3)
        .replaceAll('-', '')
        .toLowerCase()
      const whole = file.endsWith('/index.js') ? [...own, ...passed] : []
      for (const name of new Set([...own, ...whole])) {
        const alone = !used.has(new URL(file, kit).href + ' ' + name)
        const main = name.toLowerCase() === itself
        const listed = whole.includes(name)
        if (!inner.has(name) && (alone || main || listed)) found.push([file, name])
      }
    }
  return found
}
const parts = texts.get('docs/parts.md')
const lines = [...parts.matchAll(/^\| (\[`.*?) \| .* \| (.*?) +\|$/gm)].map(([, names, files]) => ({
  names: [...names.matchAll(/\[`(?:far\.)?([\w]+)`\]\(([^)]+)\)/g)].map(([, name, link]) => ({
    name,
    link,
  })),
  files: [...files.matchAll(/`([^`]+)`/g)].map(([, file]) => file),
}))
const listed = new Map(
  lines.flatMap(({ names, files }) => names.map((one) => [one.name, { ...one, files }])),
)

test('docs/parts.md has a line for every part a land can take', () => {
  const missing = makers().filter(([, name]) => !listed.has(name))
  assert.deepEqual(
    missing.map(([file, name]) => file + ' ' + name),
    [],
  )
})

test('Every line names the file that has the part, and a chapter where its name stands', async () => {
  const wrong = []
  for (const { names, files } of lines)
    for (const { name, link } of names) {
      if (files.length) {
        const modules = await Promise.all(files.map((file) => import(new URL(file, kit).href)))
        if (!modules.some((module) => name in module)) wrong.push(name + ' is not in ' + files)
      }
      const [path] = link.split('#')
      if (!new RegExp('\\b' + name + '\\b').test(texts.get('docs/' + path)))
        wrong.push(name + ' is not described in ' + path)
    }
  assert.deepEqual(wrong, [])
})

test('Every maker of the kit has a heading of its own, or stands in a table or a sentence of one', () => {
  const titles = chapters.flatMap(headings).join(' ')
  const described = guide.map((path) => (path === 'docs/parts.md' ? '' : texts.get(path))).join('\n')
  const bare = makers().filter(
    ([, name]) =>
      !new RegExp('`(far\\.|life\\.)?' + name + '`').test(titles) &&
      !new RegExp('`(far\\.|life\\.)?' + name + '([.(][^`]*)?`').test(described),
  )
  assert.deepEqual(
    bare.map(([file, name]) => file + ' ' + name),
    [],
  )
})

test('The chapter about people lists every look there is', () => {
  const life = texts.get('docs/parts/life.md')
  const missing = Object.keys(looks).filter((name) => !new RegExp('\\b' + name + '\\b').test(life))
  assert.deepEqual(missing, [])
})

// ---- files, names and options

test('Every import in the guide is of a file that is there and has the name', async () => {
  const wrong = []
  let count = 0
  for (const [path, text] of texts)
    for (const [, list, from] of text.matchAll(
      /import (\{[^}]*\}|\* as \w+|\w+) from '(\.\.\/(?:kit|sound|\w+\.js)[^']*)'/g,
    )) {
      count++
      const file = new URL('src/lands/' + from.slice(3), root)
      if (!existsSync(file)) {
        wrong.push(path + ': ' + from)
        continue
      }
      if (!list.startsWith('{')) continue
      const module = await import(file.href)
      for (const one of list.slice(1, -1).split(',')) {
        const [name] = one.trim().split(' as ')
        if (name && !(name in module)) wrong.push(path + ': ' + name + ' in ' + from)
      }
    }
  assert.ok(count > 40)
  assert.deepEqual(wrong, [])
})

test('No part of the kit knows a signal of one land', () => {
  const lands = places.map(({ id }) => id).join('|')
  const signal = new RegExp("'(?:[a-z]+:)?(?:" + lands + '|road)/')
  const wrong = []
  // The tunes of the whole game stand together, also the one that only the barrel of a land plays.
  for (const [file, { code }] of kitchen)
    for (const line of file === 'tunes.js' ? [] : code.split('\n'))
      if (signal.test(line) && !/^\s*(\*|\/\/|\/\*)/.test(line)) wrong.push(file + ': ' + line.trim())
  assert.deepEqual(wrong, [])
})

test('Every file of the kit that the guide names is there', () => {
  const wrong = []
  for (const [path, text] of texts)
    for (const [, file] of text.matchAll(
      /`(?:kit\/)?((?:parts|behind|paint|screen|text|gear|squares|world)\/[\w/-]+\.js)`/g,
    ))
      if (!existsSync(new URL(file, kit))) wrong.push(path + ': ' + file)
  assert.deepEqual(wrong, [])
})

const cells = (line) => line.split(/(?<!\\)\|/).slice(1, -1)
/** The options in the tables under a heading. */
function optionsIn(section) {
  const found = []
  let heading = null
  for (const line of section.split('\n')) {
    if (!line.startsWith('|')) heading = null
    else if (heading === null) heading = cells(line)[0].trim().toLowerCase()
    else if (heading === 'option' && !line.startsWith('| -'))
      for (const [, name] of cells(line)[0].matchAll(/`(\w+)[^`]*`/g)) found.push(name)
  }
  return found
}

// Two parts may have one name, a plate to step on and one of paint: the line that leads to this heading counts.
const fileOf = (name, link) =>
  lines.find(({ names }) => names.some((one) => one.name === name && one.link === link))?.files[0]
// What people put on is read by whoever stands at the letter, in folk/attitude.js.
const elsewhere = new Set(['letterFor wears', 'keepsakeFor wears'])

test('Every option in the tables of the chapters is one that its part looks at', () => {
  const wrong = []
  let count = 0
  for (const path of chapters)
    for (const section of prose(texts.get(path)).split(/^(?=#{2,4} )/m)) {
      const [, title] = section.match(/^#+ (.*)/) ?? []
      for (const [, name] of title?.matchAll(/`(\w+)`/g) ?? []) {
        const file = fileOf(name, path.slice('docs/'.length) + '#' + anchor(title))
        // An effect is read by the shader, not by a part.
        const known =
          file && !file.startsWith('screen/') && optionsOf(name, fileURLToPath(new URL(file, kit)))
        if (!known) continue
        for (const option of optionsIn(section)) {
          count++
          if (!known.has(option) && !elsewhere.has(name + ' ' + option))
            wrong.push(path + ': ' + name + ' ' + option)
        }
      }
    }
  assert.ok(count > 200, count + ' options')
  assert.deepEqual(wrong, [])
})

// ---- the room of docs/parts.md

const col = (n) => bench.at[0] + n * 16 + 8
const floor = bench.at[1] + 12 * 16

/** She sits by the fire. */
function sitting(weather) {
  const game = open(bench, { x: col(3), y: floor })
  game.w.sky.setWeather(weather, 600)
  game.run('', 30)
  game.run('down', 60)
  return game
}

test('A drawbridge: in the rain a frog croaks, a flower hears it, and the way is open for good', () => {
  const { w, h, land, run } = sitting('rain')
  assert.ok(run('down', 3600, () => w.on(land, 'bridge')))
  run('', 400)
  assert.ok(run('right', 600, () => h.x > col(28)) && h.y > floor - 8, 'over the bridge')
  assert.ok(w.found.has('on:guide/bridge') || w.found.has('guide/flower'))
})

test('A drawbridge: without rain there is no frog, and the bridge stays up', () => {
  const { w, h, land, run } = sitting('clear')
  run('down', 3600)
  assert.ok(!w.on(land, 'bridge'))
  assert.ok(!run('right', 600, () => h.x > col(28)))
  assert.ok(!w.hero.ride && !w.on(land, 'bridge'))
})

test('The page shows the room as it is played here', () => {
  const bare = (code) => code.replace(/\s+/g, '')
  const code = bare(read('tests/lands/benches/guide.js'))
  const [, room] = parts.match(/^const raining[^]*?^```$/m)[0].match(/^([^]*)```$/)
  assert.ok(code.includes(bare(room)))
})
