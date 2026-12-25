import { announcer } from './behind/announcer.js'
import { clock } from './behind/clock.js'
import { close } from './behind/close.js'
import { heights } from './behind/heights.js'
import { copy, farWindow, lamp, looksDown, sunEye } from './behind/programmes.js'
import { stroller } from './behind/stroller.js'
import { channelOf } from './channels.js'
import { lantern } from './finds.js'
import { curtain, moors, night, street, weather } from './look/far.js'
import { yOf } from './places.js'

// Behind the noise lies what the programme has behind it, and whoever lives there. They are made of living grain, see
// look/ghosts.js: walking she hardly sees them, and when she stands they have been there for a while.
const on = (channel) => (w) => {
  const land = w.lands.get('deadair')
  // Over the summit she sees the sky everybody has.
  return land && channelOf(land.state) === channel ? 1 - (land.state.away ?? 0) : 0
}
const always = (w) => 1 - (w.lands.get('deadair')?.state.away ?? 0)
// Where her feet are in the hall.
const floor = -2300

export const behind = {
  layers: [
    { name: 'night', depth: 0.9, y: floor, shows: on(5), art: night },
    { name: 'map', depth: 0.7, y: floor, shows: on(1), art: weather },
    { name: 'street', depth: 0.7, y: floor, shows: on(2), art: street },
    { name: 'moor', depth: 0.7, y: floor, shows: on(3), art: moors },
    { name: 'curtain', depth: 0.6, y: floor, shows: on(4), art: curtain },
    // On every programme.
    { name: 'lantern', depth: 0.6, y: yOf(94) },
    { name: 'air', depth: 0.55, y: floor, shows: always },
    { name: 'ridge', depth: 0.5, y: yOf(17), shows: always },
    { name: 'near', depth: 0.35, y: yOf(94), shows: always },
  ],
  actors: [lantern, sunEye, copy, looksDown, lamp, farWindow, clock, announcer, stroller, ...heights],
  front: close,
}
