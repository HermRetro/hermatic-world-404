// How a land is when somebody begins to look at it: the options that shoot.mjs, album.mjs and flashes.mjs share.
//
//   --hour 23  --weather storm
//   --gear umbrella,key     what she has, or `all`
//   --found a,b             what she has found or done, by its names in a save
//   --on gate,flood         signals of the land that were on before she came
//   --kept '{"t":24}'       what the land remembers (`land.kept`)
//   --visits 3              so often she has been there already
//   --change '{"channel":2}'  what changes in it now, as w.change does
//   --calm                  reduced motion
//   --bench name            tests/lands/benches/name.js instead of a land
import { gearIn } from './gear.mjs'

/** For parseArgs. */
export const options = /** @type {const} */ ({
  hour: { type: 'string', default: '19.4' },
  weather: { type: 'string', default: 'auto' },
  gear: { type: 'string', default: '' },
  tool: {type:'string'},
  found: { type: 'string', default: '' },
  on: { type: 'string', default: '' },
  kept: { type: 'string', default: '{}' },
  visits: { type: 'string', default: '0' },
  change: { type: 'string' },
  calm: { type: 'boolean' },
  bench: { type: 'string', default: '' },
})

export const list = (text) => text.split(',').filter(Boolean)

/** The same as `studio.open` takes it. */
export const startOf = (values, land) => ({
  land,
  hour: Number(values.hour),
  weather: values.weather,
  gear: gearIn(values.gear),
  ...(values.tool && {tool:values.tool}),
  found: list(values.found),
  on: list(values.on),
  kept: JSON.parse(values.kept),
  visits: Number(values.visits),
  change: values.change && JSON.parse(values.change),
})
