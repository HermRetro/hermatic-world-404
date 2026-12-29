import { airs, train } from '../kit/behind/index.js'
import { firstHill } from './look/first.js'
import { again } from './look/again.js'
import { country } from './look/country.js'
import { glimmer } from './look/glimmer.js'
import { glow } from './look/glow.js'
import { rim } from './look/rim.js'
import { eyes } from './look/ninth.js'
import { posts } from './look/posts.js'
import { blades, sole } from './look/before.js'
import { coach, hatted, otherHill, party } from './look/visitors.js'
import { cowering, foggy, lifted, otherOne } from './look/stirring.js'
import { body, evening, guessed, sea } from './look/far.js'
import { hillsInARow } from './look/row.js'
import { watchers } from './finds.js'
import { surface } from './fog.js'

const y = (row) => -316 + row * 16
const x = (col) => -12240 + col * 16

const inFog = [2, 3, 4].flatMap((col) => [
  [col, 0],
  [col, 1],
])
const outside = [0, 1, 5].flatMap((col) => [
  [col, 0],
  [col, 1],
])
/** When the fog is made to sink, everything that is fog sinks with it. */
const sinking = (w) => w.lands.get('samehill')?.state.sunk ?? 0
const clear = (w) => 1 - foggy(w)
// Whoever sits above the fog has the row to look at.
const otherShows = (w) => (w.hero.y > y(12) ? foggy(w) : 0)
/** The country goes by, very slowly. Each visit begins at the next piece of it, and on the bench of the ninth hill
 * one goes by it oneself. */
const passing = (w, t) => {
  const { walked = 0 } = w.lands.get('samehill').state
  return -3 * t - 274 * (w.visits('samehill') - 1) - walked
}

const dusk = [
  [470, '#161d3c'],
  [330, '#1c2440'],
  [250, '#27315a'],
  [185, '#3a4470'],
  [130, '#566088'],
  [88, '#7d7a9c'],
  [54, '#a98a94'],
  [28, '#cf9f8a'],
  [10, '#e9b98c'],
]
const depth = 0.8
const crownAt = x(134) * (1 - depth)
const mod = (a, n) => ((a % n) + n) % n

/** The air inside the fog, from its surface down. */
export const air = body({
  tones: ['#8ea3bd', '#7f95b4', '#7288a9', '#657a9f', '#5a6d94', '#506289', '#46577d'],
  rim: '#dbe4e6',
  every: 40,
})

/** From where one sees over the fog. The crest of the hill lies in the same rooms, but deep in it. */
const above = [{ left: x(80), top: y(0), right: x(200), bottom: y(13) }]
const west = [
  [0, 0],
  [1, 0],
]
const east = [
  [5, 0],
  [5, 1],
]
/** What lies beyond the hill is the same from outside and from the crest once the fog has gone, and painted once. */
const outdoors = {
  evening: evening({ bands: dusk, up: 640, stars: 110, seed: 3 }),
  country: country({ tone: '#776686', shade: '#685c80', light: '#fff3bb' }),
  sea: sea({
    tones: ['#8c92ae', '#74839f', '#5f7195', '#506289'],
    rim: ['#e2c6ae', '#a9b7cc', '#8ea3bd', '#7288a9'],
    seed: 9,
    high: 7,
  }),
}
const cloth = { tone: '#4c5880', rim: '#a98a94' }
const onTheCrest = (w) => w.hero.y > y(15) && w.hero.y < y(29)
const isKept = (w, { land }) => w.on(land, 'kept') && onTheCrest(w)
/** From the seventh hill on the grass is what it is to somebody small. */
const sees = (w, it) => (it.land.kept.hill >= 7 && onTheCrest(w)) || isKept(w, it)

/** Whoever is about out there, on the fog or in it. */
const actors = [
  { on: 'far sea', rooms: above, ...hatted() },
  { on: 'far sea', rooms: above, ...party({ way: -1, tone: '#3d4b74', rim: '#a9b7cc' }) },
  { on: 'far sea', rooms: above, ...otherHill({ way: 1 }) },
  { on: 'country', rooms: [...west, [0, 1], [1, 1]], ...otherHill({ way: -1 }) },
  { on: 'posts outside', rooms: [...east, [0, 1]], ...coach({ way: 1 }) },
  { on: 'sea outside', rooms: west, ...party({ way: 1, ...cloth }) },
  {
    on: 'ridge',
    ...train({ cars: 6, air: { ...airs.dusk.far, body: '#4c5d84', shade: '#42537b', rim: '#7f95b4' } }),
    rooms: inFog,
    comes: { when: isKept, after: 2, once: true },
    hint: { x: x(139), y: y(19) },
  },
  ...watchers,
]

/** And what is nearer than she is. */
const front = [
  {
    rooms: inFog,
    ...blades(),
    comes: { when: sees, after: 6, chance: 0.8, rest: 80 },
  },
  { rooms: [...west, ...above, ...east], ...sole({ way: -1 }) },
]

// The farthest first.
export const behind = {
  layers: [
    {
      name: 'evening',
      depth: 0.96,
      y: surface + 40,
      rooms: inFog,
      art: evening({ bands: dusk, up: 640, stars: 90 }),
    },
    {
      name: 'the row',
      depth,
      y: surface + 14,
      rooms: inFog,
      sways: sinking,
      art: hillsInARow({
        body: '#3d4b74',
        shade: '#334066',
        rim: '#8ea3bd',
        lamp: ['#a98a94', '#ed965b', '#fff3bb'],
        from: mod(crownAt + 190, 2560),
      }),
    },
    {
      name: 'far sea',
      depth: 0.7,
      y: surface + 12,
      rooms: inFog,
      sways: sinking,
      art: sea({
        tones: ['#8c98b4', '#7d8daf'],
        rim: ['#d9c0ae', '#a9b7cc'],
        seed: 4,
        high: 5,
      }),
    },
    {
      name: 'fog',
      depth: 0,
      y: surface,
      rooms: inFog,
      sways: sinking,
      art: air,
    },
    {
      name: 'the same hill again',
      depth: 0.72,
      y: y(28),
      rooms: inFog,
      // From the crown one sees the row instead.
      shows: (w) => foggy(w) * Math.max(0, Math.min(1, (w.hero.y - y(13)) / 48)),
      sways: lifted,
      art: again(),
    },
    // She herself, as she looks to somebody much smaller.
    { name: 'the other one', depth: 0.9, y: y(20), rooms: inFog, shows: otherShows, art: otherOne() },
    {
      name: 'ridge',
      depth: 0.6,
      y: y(25),
      rooms: inFog,
      shows: foggy,
      sways: lifted,
      art: guessed({ tones: ['#57698f', '#4c5d84'], seed: 3, high: 26 }),
    },
    {
      name: 'posts',
      depth: 0.45,
      y: y(26),
      rooms: inFog,
      shows: foggy,
      sways: cowering,
      art: posts({
        tone: '#42537b',
        rim: '#7f95b4',
        pairs: [
          [250, 232, -34],
          [372, 196, 22],
          [905, 168, -16],
          [1010, 214, 40],
        ],
      }),
    },
    // When the fog has gone, the evening outside is the evening here.
    {
      name: 'evening of the ninth',
      depth: 0.96,
      y: y(28),
      rooms: inFog,
      shows: clear,
      art: outdoors.evening,
    },
    {
      name: 'country of the ninth',
      depth: 0.93,
      y: y(24),
      rooms: inFog,
      shows: clear,
      drift: passing,
      art: outdoors.country,
    },
    {
      name: 'sea of the ninth',
      depth: 0.78,
      y: y(25),
      rooms: inFog,
      shows: clear,
      drift: (w, t) => 0.7 * passing(w, t),
      art: outdoors.sea,
    },
    { name: 'first crossing', depth: 0.35, y: y(20), rooms: inFog, shows: foggy, art: firstHill() },
    { name: 'eyes', depth: 0, y: y(28), rooms: inFog, art: eyes() },
    // Only in the second hill, and only in the seventh.
    { name: 'fire behind her', depth: 0.78, y: y(24), rooms: inFog, art: glow() },
    { name: 'the lamp in the west', depth: 0.8, y: y(24), rooms: inFog, art: glimmer() },
    { name: 'rim', depth: 0.45, y: y(22), rooms: inFog, art: rim() },
    {
      name: 'evening outside',
      depth: 0.96,
      y: y(28),
      rooms: outside,
      art: outdoors.evening,
    },
    {
      name: 'country',
      depth: 0.93,
      y: y(24),
      rooms: outside,
      drift: passing,
      art: outdoors.country,
    },
    {
      name: 'posts outside',
      depth: 0.88,
      y: y(24),
      rooms: outside,
      art: posts({
        tone: '#56608a',
        rim: '#a98a94',
        pairs: [
          [215, 150, -20],
          [292, 128, 16],
          [860, 112, -14],
          [922, 138, 22],
        ],
      }),
    },
    {
      name: 'sea outside',
      depth: 0.78,
      y: y(24),
      rooms: outside,
      drift: -2,
      art: outdoors.sea,
    },
    {
      name: 'near sea outside',
      depth: 0.5,
      y: y(28),
      rooms: outside,
      drift: -3,
      art: sea({
        tones: ['#5a6d94', '#4b5d84', '#41527a'],
        rim: ['#9fb1c6', '#7288a9', '#62769a'],
        seed: 21,
        high: 9,
      }),
    },
  ],
  actors,
  front,
  silence: 40,
}
