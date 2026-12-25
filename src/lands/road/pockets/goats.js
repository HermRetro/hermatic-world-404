import { pose, redraw } from '../../kit/parts/creatures/art.js'

// A goat of the pass, seen from the side: it stands, walks and looks round for whoever comes behind it.
const still = [
  '...............KK....',
  '..............KssK...',
  '.............KsKsK...',
  '............KK.KKKK..',
  '...............KwwwK.',
  '..............KwwKwwK',
  '..KKKKKKKKKKKKwwwwwwK',
  '.KwwwwwwwwwwwwwwwKKK.',
  'KswwwwLLLwwwwwwwK.K..',
  'KKswwLLLLLwwwwwwK....',
  '..KswwLLLwwwwwwsK....',
  '..KssswwwwwwsssK.....',
  '..KssKsKKsKKssK......',
  '..KsK.KsK.KsKsK......',
  '..KsK.KsK.KsKsK......',
  '..KKK.KKK.KKKKK......',
]
const other = redraw(
  still,
  12,
  '..KssKKsKKsKssK......',
  '.KsK...KsK..KsK......',
  '.KsK..KsK....KsK.....',
  '.KK...KK.....KK......',
)
const walking = [still, other].map((rows) => pose(rows, { foot: 9 }))

export const goatling = (b, x, y, way, walked, t) =>
  walking[Math.floor(walked / 9) % 2](b, x, y + (walked || Math.sin(t * 1.5) < 0.9 ? 0 : 1), way)
