import { landNamed } from '../places.js'
import * as pictures from './pictures.js'

// Everywhere the three ways to travel stop. She may choose what is listed here once she has been there;
// the lands set the poles, molehills and platforms themselves and name them by `net` and `id`.
//
// `kept` is the signal that says she has stood there, `opens` the one that opens a stop to everybody
// (true: from the start). `at` is where she stands, in world pixels, for whoever draws a map. Its name is that
// of its land, unless the land has two of a net or none.
const names = { rail: 'Star Rail', veranda: 'The Veranda', road: 'The Old Road' }
const stop = (net, id, land, kept, [x, y], opens = undefined) => ({
  net,
  id,
  name: names[id] ?? landNamed(land).name,
  land,
  kept,
  x,
  y,
  opens,
  picture: pictures[id],
})

export const stops = [
  // The moles' cart
  stop('moles', 'burrows', 'burrows', 'burrows/stop-burrows', [-1288, 1220]),
  stop('moles', 'waterworks', 'waterworks', 'burrows/stop-waterworks', [472, 2148]),
  stop('moles', 'undercroft', 'undercroft', 'burrows/stop-undercroft', [3736, 1860]),
  stop('moles', 'mines', 'mines', 'burrows/stop-mines', [5128, 1540]),
  stop('moles', 'clockwork', 'clockwork', 'burrows/stop-clockwork', [6456, 1188]),
  stop('moles', 'marsh', 'marsh', 'burrows/stop-marsh', [-4328, 132]),
  stop('moles', 'road', 'road', 'burrows/stop-road', [-985, 184]),
  // The balloon
  stop('balloon', 'harbour', 'harbour', 'harbour/pole-harbour', [2824, -1020]),
  stop('balloon', 'marsh', 'marsh', 'harbour/pole-marsh', [-4456, 84]),
  stop('balloon', 'canopy', 'canopy', 'harbour/pole-canopy', [-2728, -1404]),
  stop('balloon', 'edge', 'edge', 'harbour/pole-edge', [10808, -988]),
  stop('balloon', 'burrows', 'burrows', 'harbour/pole-burrows', [-3016, 884]),
  // The slip coach
  stop('coach', 'rail', 'road', 'sleeper/halt-rail', [7898, -686], true),
  stop('coach', 'veranda', 'sleeper', 'sleeper/halt-veranda', [7024, -1692], true),
  stop('coach', 'harbour', 'harbour', 'sleeper/halt-harbour', [6232, -1388], 'sleeper/stops'),
  stop('coach', 'edge', 'edge', 'sleeper/halt-edge', [11272, 228], 'sleeper/stops'),
]

// The lines of the coach, from one stop to the next. It runs them in both directions. `speed` is the
// most it does there, in pixels a second: 620 where rooms are near, up to 1400 in open sky.
// `around` has other points for as long as its signal is on.
export const legs = [
  {
    net: 'coach',
    from: 'veranda',
    to: 'rail',
    points: [
      [6700, -1500],
      [7180, -1050],
    ],
    speed: 480,
  },
  { net: 'coach', from: 'veranda', to: 'harbour', points: [[6640, -1560]], speed: 420 },
  {
    net: 'coach',
    from: 'veranda',
    to: 'edge',
    points: [
      [6880, -1560],
      [7300, -1310],
      [11900, -1310],
      [11920, -700],
      [11920, -300],
      [11560, -300],
      [11440, -180],
    ],
    // Ori's house may have come to stand in the way: then it runs above that, under the stones of the bridge.
    around: {
      when: 'edge/held',
      points: [
        [6880, -1560],
        [7300, -1310],
        [11980, -1310],
        [12000, -700],
        [11900, -388],
        [11640, -388],
        [11440, -180],
      ],
    },
    speed: 540,
  },
]
