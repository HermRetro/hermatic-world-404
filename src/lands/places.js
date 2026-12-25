// Where every land lies. This much is always loaded; the rooms themselves
// arrive when she comes near.
const room = { width: 640, height: 320 }

// Only these can be fetched and raised. The others are empty still, and rock stands in their place.
const built = new Set([
  'burrows',
  'waterworks',
  'undercroft',
  'mines',
  'clockwork',
  'canopy',
  'marsh',
  'harbour',
  'edge',
  'sleeper',
  'overflow',
  'underside',
  'seam',
  'still',
  'unfinished',
  'samehill',
  'thumbnail',
  'deadair',
  'blank',
])

// Far ends of rides, where the land that made them has to be there as well: [x, y] of a stop.
const reaches = {
  // Every stop of the moles' cart.
  burrows: [
    [472, 2148],
    [3736, 1860],
    [5128, 1540],
    [6456, 1188],
    [-4328, 132],
    [-985, 184],
  ],
  // The pole where the balloon comes down.
  harbour: [
    [2805, -405],
    [-4456, 84],
    [-2728, -1404],
    [10808, -988],
    [-2936, 132],
    [-3016, 884],
  ],
  // The platforms of the slip coach.
  sleeper: [
    [7898, -686],
    [6232, -1388],
    [11272, 228],
  ],
  // The hole and the button in the floor of the burrows, and the plughole of the works.
  overflow: [
    [-960, 2116],
    [1040, 2148],
  ],
  // The shore where the paper ride lands.
  blank: [[70, 238]],
}

const land = (id, name, left, top, cols, rows, tint) => ({
  id,
  name,
  tint,
  left,
  top,
  right: left + cols * room.width,
  bottom: top + rows * room.height,
  ends: reaches[id] ?? [],
  built: built.has(id),
})

/** The whole world, whether built or not. */
export const places = [
  land('burrows', 'The Burrows', -3280, 644, 4, 5, '#8c5a5c'),
  land('waterworks', 'The Waterworks', -720, 964, 5, 4, '#3d8f8a'),
  land('undercroft', 'The Undercroft', 2480, 964, 4, 5, '#8f84a8'),
  land('mines', 'The Echo Mines', 5040, 1284, 4, 4, '#6a4fa8'),
  land('clockwork', 'The Clockwork', 6320, -316, 6, 5, '#a07a4a'),
  land('canopy', 'The Canopy', -4560, -1596, 5, 4, '#5d9a5f'),
  land('marsh', 'The Marsh', -8400, -316, 9, 3, '#6f8f84'),
  land('harbour', 'The Harbour', 1840, -1916, 7, 4, '#6fa5d8'),
  land('edge', 'The Edge', 9680, -1180, 6, 5, '#c9b3bd'),
  land('sleeper', 'The Sleeper', 6960, -2236, 10, 2, '#8a4a6a'),
  land('overflow', 'The Overflow', -2640, 2564, 6, 4, '#9fb4e0'),
  land('underside', 'The Underside', 1200, 2564, 4, 3, '#4fc0b4'),
  land('seam', 'The Seam', 3760, 2884, 5, 3, '#b59a6a'),
  land('still', 'The Still', 7600, 1284, 4, 4, '#d8c79a'),
  land('unfinished', 'The Unfinished', 13520, -1180, 6, 4, '#4a78d0'),
  land('samehill', 'Same Hill', -12240, -316, 6, 2, '#7d8cab'),
  land('thumbnail', 'The Thumbnail', -9680, -1916, 6, 4, '#a39a4a'),
  land('deadair', 'Dead Air', 3120, -3516, 5, 5, '#8d939c'),
  land('blank', 'Blank', -1360, -1916, 5, 3, '#e8e8e8'),
]

/** Those she can walk into. */
export const lands = places.filter((one) => one.built)

export const landNamed = (id) => places.find((one) => one.id === id)

const close = (box, x, y, across, along) =>
  box.left < x + across && box.right > x - across && box.top < y + along && box.bottom > y - along

/** The lands that have something to show within so many pixels of a place. */
export const landsNear = (x, y, across, along, among = lands) =>
  among.filter(
    (one) =>
      close(one, x, y, across, along) ||
      one.ends.some(([left, top]) =>
        close({ left, right: left, top, bottom: top }, x, y, across, along),
      ),
  )
