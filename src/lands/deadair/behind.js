import { channelOf } from './channels.js'
import { curtain, moors, night, street, weather } from './look/far.js'

// Behind the noise lies what the programme has behind it. Nothing happens there yet: `actors` and `front` are
// for whoever brings life. Whoever lives there wears the two tones of the snow, see kit/screen/alive.js.
const on = (channel) => (w) => {
  const land = w.lands.get('deadair')
  // Over the summit she sees the sky everybody has.
  return land && channelOf(land.state) === channel ? 1 - (land.state.away ?? 0) : 0
}
// Where her feet are in the hall.
const floor = -2300

export const behind = {
  layers: [
    { name: 'map', depth: 0.7, y: floor, shows: on(1), art: weather },
    { name: 'street', depth: 0.7, y: floor, shows: on(2), art: street },
    { name: 'moor', depth: 0.7, y: floor, shows: on(3), art: moors },
    { name: 'curtain', depth: 0.6, y: floor, shows: on(4), art: curtain },
    { name: 'night', depth: 0.9, y: floor, shows: on(5), art: night },
  ],
}
