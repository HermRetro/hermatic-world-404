import { breathOf } from './parts/breath.js'

// What the burrows sound like. The clarinet has the hall and the streets; where somebody sleeps, thinks or is
// afraid it stays outside. Under all of it goes one breath, and whoever climbs down finds out whose it is.
export const sound = {
  like: 'burrows',
  steps: { 1: 'dirt', 2: 'stone', 4: 'grass', 5: 'wood', 6: 'sand', boards: 'wood' },
}

const only = (parts, more = {}) => ({
  mix: { lead: 0, second: 0, floor: 0, beat: 0, run: 0, ...parts },
  ...more,
})
const rooms = {
  '3,0': { air: 'den', music: { mix: { beat: 0.4, run: 0.5 } } },
  '2,0': { music: { room: 'hall', mix: { beat: 0.6 } } },
  '1,0': { air: 'parlour' },
  // Daylight, and hardly anything else.
  '0,0': { air: 'cave', music: only({ lead: 0.7, second: 0.4 }, { room: 'far' }) },
  '0,1': { air: 'parlour', music: { mix: { lead: 0.6, beat: 0, run: 0 } } },
  '1,1': { music: { room: 'hall' } },
  '0,2': { air: 'parlour', music: only({ lead: 0.5, second: 1, floor: 0.5 }) },
  '0,3': { air: 'parlour', music: only({ second: 0.8 }, { room: 'wall' }) },
  // The music only really begins to work when the belt does.
  '3,1': {
    air: 'works',
    music: (w, land) =>
      w.on(land, 'earth') ? { mix: { floor: 0.7 } } : only({ lead: 0.6, floor: 0.4, beat: 0.25 }),
  },
  '3,2': { air: 'cave', music: only({ second: 0.5, floor: 0.35 }, { room: 'far' }) },
  '3,3': { air: 'street', music: only({ lead: 0.5, floor: 0.6 }, { room: 'wall' }) },
  '3,4': { air: 'below', music: only({ second: 0.5, floor: 0.5 }, { room: 'far' }) },
  // The pots are to be heard.
  '1,3': { air: 'cistern', music: only({ second: 0.35, floor: 0.4 }) },
  // The only music is the nurse.
  '2,3': { air: 'den', music: only({ lead: 0.7 }, { tune: 'lullaby' }) },
}
const below = { air: 'below', music: only({ second: 0.3, floor: 0.45 }, { room: 'far', rate: 0.75 }) }

/** Gives a room its own air and its share of the music. */
export const withSound = (room) => ({
  ...(room.at[1] === 4 && room.at[0] < 3 ? below : rooms[String(room.at)]),
  ...room,
})

/**
 * His breath, asked for in every step: air that is drawn up high and comes back lower. Under the grass one takes it
 * for the wind, on his chest it is louder than anything else. When he listens it is gone.
 */
export function hearBreath(land, w) {
  const breath = breathOf(w)
  const { x, y } = w.hero
  if (!breath?.way || x < land.left || x > land.right || y < land.top || y > land.bottom) return
  const deep = (y - land.top) / (land.bottom - land.top)
  const swell = Math.sin(Math.PI * Math.min(1, 0.08 + 0.92 * breath.level))
  w.hold('wind', {
    id: land.id + '/breath',
    pitch: breath.way > 0 ? -2 + 3 * breath.level : -7 + 4 * breath.level,
    gain: (0.1 + 0.9 * deep * deep) * Math.max(0.05, swell),
  })
  // Whoever lies on his chest hears that there is something large behind the air.
  const chest = Math.max(0, deep - 0.72) / 0.28
  if (chest)
    w.hold('drone', {
      id: land.id + '/chest',
      pitch: breath.way > 0 ? -3 + breath.level : -5 + breath.level,
      gain: 0.75 * chest * swell,
    })
}
