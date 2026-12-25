import { cream, ink, peach } from '../../art/brush.js'
import { floorAt } from '../../trails/atlas.js'
import { letterFor, person } from '../kit/parts/folk/person.js'
import { allHome } from '../kit/parts/squares/gold.js'
import { places } from './blocks/places.js'
import { homeOf } from './homes/landmark.js'
import { people } from './texts.js'

// Nell. She mends whatever holds the road together, and is round it once a day. At eighteen she comes out of
// the cabin with her rope, just when somebody new has found out how to walk.
const home = -100
const bench = -62
const lines = people.nell
const at = (x) => [(x - home) / 16, (floorAt(x) - floorAt(home)) / 16]

const mended = (land) => (w) => w.on(null, 'road/' + homeOf(land))
const mill = mended('thumbnail')
const arches = mended('seam')
// One day in five she sits on the jetty with her boots off. Nobody is told on which one.
const off = (w) => w.sky.day() % 5 === 3
const below = (w) => w.found.has('burrows/giant') && !off(w)
const works = (w) => !off(w) && !below(w)
const dry = (w) => !['rain', 'storm'].includes(w.weather())

const knots = [186, 230, 274, 318]
const evening = [
  ...knots.map((x, n) => ({ at: 18 + n * 0.2, to: at(x), job: 'ropes', face: 1, name: 'bridge' })),
  { at: 19, to: at(627), act: 'work', face: 1, name: 'arch' },
  { at: 20, to: at(home), gone: true },
]
const route = {
  stops: [
    { at: 0, to: at(home), gone: true },
    { at: 5.2, to: at(-1300), act: 'work', face: -1, name: 'frame', when: works },
    { at: 11, to: at(1880), job: 'hammers', face: 1, name: 'mill', when: works },
    { at: 11, to: at(1272), act: 'sit', face: 1, name: 'jetty', when: off },
    { at: 13, to: at(3410), act: 'work', face: -1, name: 'ruins', when: works },
    { at: 14.9, to: at(home), gone: true, name: 'home' },
    ...evening,
    { at: 20.6, to: at(bench), act: 'sit', seat: 9, face: 1, name: 'bench', when: dry },
    { at: 21.4, to: at(bench), act: 'doze', seat: 9, face: 1, name: 'bench', when: dry },
    { at: 22.6, to: at(home), gone: true },
  ],
  excuse: lines.return,
  // She knows a way past everything that is shut. She put half of it there.
  passes: ({ kind }) => kind.name === 'block',
}

const block = (id) => ({ found: 'road/' + id })
const says = [
  // Before everything she might have to say about what has changed.
  { line: 'first', test: (w) => !w.found.has('road/nell/met') },
  { line: 'oneLeft', test: (w) => allHome(w) && !w.found.has('home:gold') },
  { line: 'afterwards', found: 'home:gold', once: true },
  { line: 'afterLetter', found: 'sent:nell', once: true },
  { line: 'square', carrying: true, test: (w) => !!w.carried?.what?.startsWith('square') },
  { line: 'stick', test: (w) => w.gear.tools.stick.lit },
  { line: 'salt', carrying: 'salt' },
  { line: 'mitten', found: 'item:mitten', once: true },
  { line: 'firstHome', test: (w) => [...w.found].some((name) => name.startsWith('home:')), once: true },
  ...Object.keys(places).map((id) => ({ line: id, ...block(id), once: true })),
  ...['overflow', 'samehill', 'thumbnail', 'seam', 'underside', 'still', 'unfinished', 'deadair'].map(
    (land) => ({ line: land, test: mended(land), once: true }),
  ),
  { line: 'canvas', found: 'road/canvas', once: true },
  { line: 'cat', found: 'road/cat', once: true },
  { line: 'hare', found: 'road/hare', once: true },
  { line: 'farLamp', found: 'road/farlamp', once: true },
  { line: 'asleep', stop: 'bench', hour: [21.4, 23] },
  { line: 'evening', stop: 'bench' },
  { line: 'dayOff', stop: 'jetty' },
  { line: 'mended', stop: 'mill', test: mill },
  { line: 'mended', stop: 'ruins', test: arches },
  { line: 'mill', stop: 'mill', test: (w) => !mill(w) },
  { line: 'ruins', stop: 'ruins', test: (w) => !arches(w) },
  { line: 'dryingFrame', stop: 'frame' },
  { line: 'arch', stop: 'arch' },
  { line: 'bridge', stop: 'bridge', first: false },
  { line: 'rain', weather: 'rain' },
  { line: 'fog', weather: 'fog' },
  { line: 'return', again: 1 },
  { line: 'home', hour: [16, 18] },
  ...lines.later.map((say) => ({ say, again: 2 })),
]

// In the last scene she is one of those who sit on the bank.
const nell = person({
  id: 'nell',
  look: 'nell',
  lines,
  says,
  route,
  when: (w) => !w.lands.get('road').state.gathering,
})

// In the mornings after the giant woke, she stands where the roots end and lends the moles a hand.
const nellBelow = person({
  id: 'nell-below',
  look: 'nell',
  lines,
  act: 'work',
  face: -1,
  when: (w) => below(w) && w.hour() > 5.2 && w.hour() < 16.5,
  says: [{ line: 'bucket' }, { line: 'wheel' }, { line: 'rootBridge' }],
})

// Two mugs, once Cal and Wyn have written to her: one is hers.
function mugs(b, x, y) {
  for (const [dx, color] of [
    [13, '#4a9392'],
    [21, '#d9655a'],
  ]) {
    b.d(ink, x + dx - 1, y - 6, 7, 6)
    b.d(ink, x + dx + 5, y - 5, 3, 4)
    b.d(color, x + dx, y - 5, 5, 5)
    b.d(peach, x + dx, y - 5, 5)
    b.d(cream, x + dx + 1, y - 4, 1, 3)
  }
}

// The bench under the window on the lake side.
const wood = { layer: -1 }
wood.paint = (it, b) => {
  const { x, y } = it
  for (const u of [-20, 19]) b.d(ink, x + u, y - 8, 5, 8)
  b.d(ink, x - 24, y - 11, 53, 4)
  b.d('#98544e', x - 23, y - 10, 51, 2)
  b.d('#e69468', x - 23, y - 10, 51)
}

const post = letterFor({
  who: 'nell',
  stays: mugs,
  open: false,
  up: 11,
  says: { line: 'letter' },
})

export const folk = [
  { kind: wood, id: 'bench', x: bench, y: floorAt(bench), w: 56, h: 11 },
  { ...post, x: bench, y: floorAt(bench) },
  { ...nell, x: home, y: floorAt(home) },
  { ...nellBelow, x: -1210, y: 557 },
]
