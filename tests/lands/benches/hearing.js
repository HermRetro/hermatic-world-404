import { ink } from '../../../src/art/brush.js'
import { look } from '../../../src/lands/burrows/look.js'

// The hardest case of slow sound: a long deck with four stones that sing and a heart that opens only
// if all four arrive together. Under it a pool with a stone in it, and a cell that swallows sound.
export const tones = { low: '#8f62b8', middle: '#4fb8c9', high: '#e8a2c8' }

/** A crystal: E strikes it, and a ring of its own voice makes it ring by itself. */
export const crystal = (voice, note, range = 480) => ({
  kind: {
    prompt: () => 'Strike',
    start: (it) => (it.dull = 0),
    use(it, w) {
      sound(it, w)
      return 'operate'
    },
    hear(it, w, call) {
      if (call.voice === it.voice || call.name === 'bell') sound(it, w, call)
    },
    paint(it, b, w) {
      const tall = 14 + it.note * 8
      b.d(ink, it.x - 6, it.y - tall - 1, 12, tall + 1)
      b.d(tones[it.voice], it.x - 5, it.y - tall, w.time < it.dull ? 3 : 9, tall)
    },
  },
  voice,
  note,
  range,
  w: 14,
  h: 30,
})
function sound(it, w, after = null) {
  if (w.time < it.dull) return
  it.dull = w.time + 4
  w.play(it, it.note, { name: 'crystal', up: 16, range: it.range, voice: it.voice, after })
}

/** Something that only writes down what it hears, and when. */
export const ear = (more) => ({
  kind: {
    start: (it) => (it.heard = []),
    hear: (it, w, call) => it.heard.push({ ...call, when: w.time }),
  },
  w: 16,
  h: 16,
  ...more,
})

const heart = {
  start(it) {
    it.came = new Map()
    it.open = false
  },
  hear(it, w, { by, name }) {
    if (name !== 'crystal') return
    it.came.set(by.name, w.time)
    const times = ['one', 'two', 'three', 'four'].map((id) => it.came.get(id) ?? -99)
    if (Math.max(...times) - Math.min(...times) <= 0.35) it.open = true
  },
  paint: (it, b) => b.d(it.open ? '#ffcc87' : '#41234b', it.x - 12, it.y - 40, 24, 40),
}

export default {
  id: 'hearing',
  at: [16000, 6404],
  look: {
    ...look,
    wave: ({ voice }) => voice && { color: tones[voice] },
  },
  sound: { like: 'mines' },
  steps: true,
  hears: {
    speed: 160,
    wet: 480,
    rings: 28,
    // The cell at the right end.
    deaf: (x) => x > 16000 + 71 * 16,
  },
  rooms: [
    {
      at: [0, 0],
      map: `
################################################################################
#......................................................................##......#
#......................................................................##......#
#......................................................................##......#
#......................................................................##......#
#......................................................................##......#
#......................................................................##......#
#...................................................................o..##....q.#
#...............................................................################
#..............................................................#################
#...........a......b...c......d....H..........................##################
###########################################..................###################
###########################################................#####################
###########################################.......z.....p...####################
###########################################~~~~~~~~~~~~~~~~#####################
###########################################~~~~~~~~~~~~~~~~#####################
###########################################~~~~~~~~~~~~~~~~#####################
###########################################s~~~~~~~~~~~~~~t#####################
################################################################################
################################################################################
      `,
      things: {
        a: { ...crystal('low', 0), id: 'one' },
        b: { ...crystal('middle', 2), id: 'two' },
        c: { ...crystal('high', 4), id: 'three' },
        d: { ...crystal('low', 0), id: 'four' },
        H: { id: 'heart', kind: heart, w: 24, h: 40 },
        s: { ...crystal('middle', 1, 320), id: 'drowned', free: true },
        t: ear({ id: 'wet', free: true }),
        p: ear({ id: 'dry', free: true }),
        z: ear({ id: 'middle', free: true }),
        o: ear({ id: 'outside' }),
        q: ear({ id: 'cell' }),
      },
    },
  ],
}
