import { proofs } from '../hollows/paths.js'
import { order } from '../hollows/travel.js'
import { brush } from '../../art/brush.js'
import { text } from '../../native/ink.mjs'
import { chambers } from './buried.js'
import { ways } from './ways.js'
import { dwellings, roomKey } from './places.js'
import { extensions } from '../expansions/index.js'
import { mementos } from '../towns/keepers.js'
import { rounds } from './actions.js'
import { tools, names } from '../adventure/tools.js'
import { hull } from '../../lands/kit/behind/marks.js'

const ink = '#15132d',
  gold = '#ffce85',
  paper = '#ffeac5',
  blue = '#84dbcf',
  muted = '#9893aa'
const { cos, sin, PI, round } = Math
const prints = {
  bread: ['#ba6746', 'loaf'],
  inn: ['#36616d', 'antlers'],
  garden: ['#207463', 'sprout'],
  books: ['#90415d', 'page'],
  lens: ['#355286', 'beacon'],
  clock: ['#944237', 'dial'],
  paint: ['#3b638b', 'pencil'],
  maps: ['#584473', 'rose'],
  post: ['#73436a', 'letter'],
  bath: ['#295b74', 'newt'],
}
export function stamp(b, trade, x, y) {
  const { d, line, disk } = b
  const [tone, shape] = prints[trade]
  d(paper, x - 15, y - 18, 31, 37)
  for (let i = -15; i <= 15; i += 5)
    for (const sign of [-1, 1]) {
      d(ink, x + i, y + 17 * sign, 2, 2)
      d(ink, x + 14 * sign, y + i, 2, 2)
    }
  d(tone, x - 12, y - 15, 25, 31)
  for (let i = -8; i <= 8; i += 4) d(gold, x + i, y + 11, 2)
  if (shape === 'loaf') {
    disk(gold, x, y, 10, 7)
    for (let i = -6; i < 7; i += 4) line(tone, x + i, y - 6, x + i + 2, y - 2)
  } else if (shape === 'antlers') {
    for (const q of [-1, 1]) {
      line(paper, x, y + 6, x + 8 * q, y - 8, 2)
      line(paper, x + 6 * q, y - 6, x + 4 * q, y - 12, 2)
      line(paper, x + 4 * q, y, x + 10 * q, y - 4, 2)
    }
  } else if (shape === 'sprout') {
    line(gold, x, y + 8, x, y - 6, 2)
    disk(blue, x + 4, y - 8, 5, 4)
    disk(blue, x - 4, y - 2, 5, 3)
  } else if (shape === 'page') {
    for (const q of [-1, 1])
      hull(b, paper, [
        [x + q, y - 6],
        [x + 10 * q, y - 10],
        [x + 10 * q, y + 4],
        [x + q, y + 8],
      ])
  } else if (shape === 'beacon') {
    hull(b, paper, [
      [x - 5, y + 7],
      [x - 2, y - 7],
      [x + 2, y - 7],
      [x + 5, y + 7],
    ])
    d(gold, x - 4, y - 11, 9, 5)
    d(tone, x - 5, y, 11, 3)
  } else if (shape === 'dial') {
    disk(gold, x, y - 2, 10)
    disk(tone, x, y - 2, 8)
    d(paper, x, y - 9, 1, 8)
    line(paper, x, y - 1, x + 5, y + 2)
  } else if (shape === 'rose') {
    for (let i = 0; i < 8; i++)
      line(i % 2 ? blue : paper, x, y - 2, x + cos((i * PI) / 4) * 9, y - 2 + sin((i * PI) / 4) * 9, 2)
  } else if (shape === 'letter') {
    d(paper, x - 10, y - 8, 21, 13)
    for (const q of [-1, 1]) line(tone, x + q * 10, y - 8, x, y)
    disk(gold, x, y, 2)
  } else if (shape === 'pencil') {
    line(gold, x - 6, y + 4, x + 7, y - 11, 4)
    line(paper, x - 6, y + 4, x - 9, y + 7, 2)
  } else {
    for (let i = 0; i < 16; i++) disk('#ffa088', x - 8 + i, y + sin(i * 0.41) * 5, 3 - i * 0.1)
    disk(gold, x - 7, y, 4)
    disk(ink, x - 8, y - 2, 1)
  }
}

const trophies = [
  ['quay-supper', 'Supper under the bridge'],
  ['wick-fire', 'A moth of spun glass'],
  ['first-batch', 'A warm heel of bread'],
  ['silver-run', 'Harbour lights'],
  ['silk-brood', 'A skein of moon silk'],
  ['line-current', 'Song of the cuckoo'],
  ['market-lamps', 'Light under the market'],
  ['lamp-nursery', 'The lantern nursery'],
  ['rooftop-family', 'A print of three cats'],
  ['fold-nest', 'An origami egg'],
  ['paper-flight', 'A feather in ink'],
  ['reed-brood', 'A speckled eggshell'],
  ['lamp-wax', 'A drop of moon honey'],
  ['silver-fry', 'Scale of a silver fry'],
  ['low-bell', 'Salt on the clapper'],
  ['dead-letter', 'Developed envelope'],
  ['night-parcel', 'Parcel for yesterday'],
  ['printed-letter', 'Letter without an address'],
  ['addressed', 'Moonlit 404 postmark'],
  ['missing-star', 'The first star'],
  ['cage-light', 'Blue seam'],
  ['feed-chick', 'A down feather'],
  ['postmark', 'Red boat postmark'],
  ['catch', 'First catch'],
  ['firefly', 'Lantern fly'],
  ['jackpot', 'Brass ring'],
  ['flight', 'Winged letter'],
  ['nightpost', 'Night post'],
  ['ore', 'Ore siding'],
  ['card', 'Postcard'],
  ['carousel', 'Lantern wheel'],
  ['signal', 'Abbey signal'],
]
export function pages(g) {
  const things = [
    ...tools.map((k) => [k, names[k]]),
    ...trophies,
    ...proofs.map((key, i) => [
      key,
      ['Water', 'Flower', 'Summit'][i] +
        ' print    ' +
        (order.indexOf(i) + 1) +
        (order[0] === i ? ' hole' : ' holes'),
    ]),
    ...Object.entries(extensions).map(([id, e]) => ['recovered-' + id, e.prize[1]]),
    ...Object.entries(mementos).map(([id, name]) => ['recovered-' + id, name]),
    ...ways.map((w) => [w.mark, w.prize]),
    ...dwellings.map((p) => [roomKey(p), p.prize]),
  ]
    .filter(([k]) => g.finds.has(k))
    .map(([, name]) => name)
  const list = []
  for (let j = 0; j < things.length || !j; j += 10) list.push(things.slice(j, j + 10))
  return list
}
export function ledger(ctx, g, W, H) {
  const { finds } = g
  const b = brush(ctx)
  const { d } = b
  ctx.save()
  d('#080d24a6', 0, 0, W, H)
  ctx.translate(round(W / 2), round(H / 2))
  d(ink, -252, -118, 505, 239)
  d('#96523e', -249, -115, 499, 232)
  for (const x of [-242, 3]) {
    d(gold, x, -109, 239, 219)
    d('#242039', x + 1, -108, 237, 217)
    d('#6c4551', x + 13, -78, 213)
    d('#6c4551', x + 13, 77, 213)
  }
  for (let j = -91; j <= 95; j += 13) d('#bd7953', -5, j, 11, 3)
  const label = (s, x, y, color = paper) => text(ctx, s, x, y, color, true)
  label('LOST POST', -123, -96, gold)
  const archive = chambers.filter((c) => finds.has(c.mark))
  for (const [i, c] of chambers.entries()) {
    const x = -203 + (i % 5) * 40,
      y = -48 + Math.floor(i / 5) * 47
    if (finds.has(c.mark)) stamp(b, c.home.trade, x, y)
    else {
      d(ink, x - 14, y - 17, 29, 35)
      if (finds.has(c.open)) b.disk(blue, x, y, 3)
    }
  }
  label(archive.length + ' / ' + chambers.length, -123, 30, blue)
  const latest = archive.find((c) => c === g.room?.lower) ?? archive.at(-1)
  if (latest) label(archive.length === 10 ? 'The artist in Blank awaits.' : latest.name, -123, 54)
  const letters = [...rounds].reverse().find((r) => finds.has(r[1]))
  if (letters) label(finds.has('nightpost') ? 'Night post restored' : 'To ' + letters[3], -123, 90, gold)
  const lists = pages(g)
  label('KEEPSAKES  ' + (g.page + 1) + ' / ' + lists.length, 123, -96, gold)
  for (const [i, item] of lists[g.page].entries()) {
    d(blue, 29, -63 + i * 14, 3, 3)
    text(ctx, item, 41, -65 + i * 14)
  }
  if (lists.length > 1) label('A  /  D', 123, 89, blue)
  label('J', 223, 89, muted)
  ctx.restore()
}
