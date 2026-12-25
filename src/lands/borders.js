// Where two lands touch, the rock, the walls and the sky of the one reach into the other along a ragged line. That
// needs no entry: this is the list of those that need more or something else. Two names, the left or the upper one
// first, in the order of the alphabet.
//
//   wide    how far rock and walls reach over, in pixels
//   sky     how far the two skies reach into each other, 0 for not at all
//   middle  where the middle of that lies, so many pixels right of the line or below it; left and above count below 0
//   torn    a sheet that ends: one torn line through everything, with a lighter edge of so many pixels
//   hem     what hangs over a level line with rock above and open air below: 'crowns' or 'cloud', from kit/paint/hems.js
//   tones   its colours, from the farthest to the nearest, and the light on its edge; or several such lists that lie
//           over each other, each with how much of it `shows` now
const between = (hour, from, to) => Math.max(0, Math.min(1, (hour - from) / (to - from)))
/** From dark to light and back again: as much of it as there is of the harbour's own clouds of that hour. */
const share =
  ([wakes, up, sinks, gone]) =>
  (w) =>
    w.hour() < 12 ? between(w.hour(), wakes, up) : 1 - between(w.hour(), sinks, gone)
const clouds = [
  { tones: ['#28345e', '#222d54', '#1e294e', '#3a4a78'], shows: () => 1 },
  { tones: ['#5d5470', '#4d4868', '#434266', '#8a6873'], shows: share([4.8, 6, 19, 20.4]) },
  { tones: ['#aebbd0', '#9fafc9', '#8fa2c0', '#e6e6e6'], shows: share([6.6, 7.6, 17, 18.2]) },
]

export const borders = {
  // A mast stands before the line, and the harbour's rock begins behind it.
  'blank harbour': { wide: 0, sky: 0 },
  // The ground of the wood has the marsh under it: from down there one sees crowns and what hangs from them.
  'canopy marsh': { hem: 'crowns', tones: ['#3a5560', '#2b434d', '#1f313d', '#3f6257'], sky: 0 },
  // The station stands on a bank of the clouds the harbour looks up to.
  'deadair harbour': { hem: 'cloud', tones: clouds, sky: 0 },
  // Two sheets of paper: the ruled one is torn off and lies on the blue one.
  'edge unfinished': { torn: 3, wide: 26 },
  // Behind the gate begins the air of the sunken streets, and the works have no such thing: only their tiles go on.
  'waterworks undercroft': { sky: 0 },
  // Evening over the sea on one side, night and fog on the other. The evening ends before the line, in the mist
  // that stands there.
  'samehill marsh': { sky: 200, middle: -210 },
}
