// Where water with two sides lies: first column, first row, last column, last row. The walls behind it are
// painted in its colour, so no other colour shows between it and an uneven bank.
export const waters = {
  well: [[16, 0, 21, 8]],
  'first-pond': [[26, 5, 31, 8]],
  'second-pond': [[48, 5, 53, 8]],
  swing: [[22, 30, 29, 33]],
  'isle-pond': [[13, 43, 19, 46]],
  'bath-pool': [[128, 15, 135, 18]],
  'beach-pond': [[126, 34, 131, 37]],
  // Its lower half reaches further west, up a ramp. Each step goes one square into the rock, because the rock
  // does not keep to its squares there.
  'great-water': [
    [96, 24, 113, 31],
    [95, 27, 95, 31],
    [94, 28, 94, 31],
    [93, 29, 93, 31],
    [92, 30, 92, 31],
  ],
}
/** The first row of the night water, and of its bed. */
export const night = { top: 52, bed: 60 }

// Darker from both skins to the middle: colours, and how far from a skin each of them reaches.
export const peachTones = ['#ffcc87', '#f3a672', '#dd8160', '#c3695c', '#a9545a', '#8c4556']
export const peachDepths = [3, 9, 18, 31, 48, Infinity]
// The night water has only one skin, and a bottom nobody sees.
export const nightTones = ['#27325f', '#1c2850', '#152043', '#101937', '#0c132d']
export const nightDepths = [5, 20, 44, 74, Infinity]

const toneAt = (tones, depths) => (deep) => tones[depths.findIndex((one) => deep < one)]
/** The colour so many pixels from the nearest skin. */
export const peachAt = toneAt(peachTones, peachDepths)
export const nightAt = toneAt(nightTones, nightDepths)
