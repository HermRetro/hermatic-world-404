// Whether anything on the picture flashes. It lets every room of a land live for a while without her doing
// anything and counts how often each part of the picture goes bright and dark again.
//
//   node tools/lands/flashes.mjs burrows
//        [--rooms "0,0 1,2"]     only these, by column and row
//        [--seconds 4]           so long each room is watched
//        [--hour 23] [--weather storm] [--gear ...] [--found ...] [--on ...]   as in album.mjs
//        [--calm]                reduced motion
//        [--bench name]
//
// Light that goes on and off more than three times a second on a part of the picture that fills a quarter of
// what the eye takes in can bring on a fit: DANGER, never allowed. The second measure is our own. A flicker
// is a weaker change on more than a twentieth of the picture. Flames and small lamps stay below both.
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const across = 64
const down = 36
const rate = 60
// Three times bright and dark again are six changes, the seventh is one too many.
const allowed = 6

/**
 * How many fields change too often within one second: `{ view, all, second }`, the most of them in a ninth of
 * the picture, the most in the whole of it, and when.
 * @param {ArrayLike<number>[]} frames how bright each field is, 0 to 1
 * @param {{ across: number, down: number, rate: number, least: number, ceiling?: number }} how
 *   `least` is what counts as a change; nothing brighter than `ceiling` counts as dark
 */
export function restless(frames, { across, down, rate, least, ceiling = 1 }) {
  const fields = across * down
  const turn = Array.from(frames[0])
  const way = new Int8Array(fields)
  const changes = Array.from({ length: fields }, () => /** @type {number[]} */ ([]))
  const worst = { view: 0, all: 0, second: 0 }
  const busy = new Uint8Array(fields)
  for (const [n, frame] of frames.entries()) {
    for (let i = 0; i < fields; i++) {
      const step = frame[i] - turn[i]
      const to = Math.sign(step)
      const list = changes[i]
      if (to === way[i]) turn[i] = frame[i]
      else if (Math.abs(step) >= least && Math.min(frame[i], turn[i]) < ceiling) {
        way[i] = to
        turn[i] = frame[i]
        list.push(n)
      }
      while (list.length && list[0] <= n - rate) list.shift()
      busy[i] = list.length > allowed ? 1 : 0
    }
    const all = busy.reduce((sum, one) => sum + one, 0)
    if (!all) continue
    const view = crowd(busy, across, down)
    if (view > worst.view || (view === worst.view && all > worst.all))
      Object.assign(worst, { view, second: n / rate })
    worst.all = Math.max(worst.all, all)
  }
  return worst
}

// The most marked fields in any part of the picture a third as wide and high as the whole.
function crowd(marks, across, down) {
  const [wide, high] = [Math.floor(across / 3), Math.floor(down / 3)]
  const line = across + 1
  const sums = new Int32Array(line * (down + 1))
  for (let r = 0; r < down; r++)
    for (let c = 0, row = 0; c < across; c++) {
      row += marks[r * across + c]
      sums[(r + 1) * line + c + 1] = sums[r * line + c + 1] + row
    }
  let most = 0
  for (let r = high; r <= down; r++)
    for (let c = wide; c <= across; c++) {
      const [bottom, top] = [r * line, (r - high) * line]
      most = Math.max(
        most,
        sums[bottom + c] - sums[bottom + c - wide] - sums[top + c] + sums[top + c - wide],
      )
    }
  return most
}

/** What to say about a room from how bright its frames were, or null if it is calm enough. */
export function verdict(frames, size = { across, down, rate }) {
  const ninth = Math.floor(size.across / 3) * Math.floor(size.down / 3)
  const bright = frames.map((frame) => Array.from(frame, (v) => v ** 2.2))
  const flash = restless(bright, { ...size, least: 0.1, ceiling: 0.8 })
  if (flash.view * 4 >= ninth) return { danger: true, share: flash.view / ninth, second: flash.second }
  const flicker = restless(frames, { ...size, least: 0.06 })
  const share = flicker.all / (size.across * size.down)
  return share > 0.05 ? { danger: false, share, second: flicker.second } : null
}

// In the page: lets the world run and reads all layers of the picture, one on the other, very small.
const watch = ([seconds, across, down]) => {
  const small = document.createElement('canvas')
  small.width = across
  small.height = down
  const ctx = small.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  const scene = document.querySelector('#scene')
  const { left, top, width, height } = scene.getBoundingClientRect()
  const heightOf = (node) => Number(getComputedStyle(node).zIndex) || 0
  const layers = () =>
    [...scene.querySelectorAll('canvas')]
      .filter((node) => node.checkVisibility() && !node.closest('dialog'))
      .sort((a, b) => heightOf(a) - heightOf(b))
  const frames = []
  for (let n = 0; n < seconds * 60; n++) {
    window.studio.run([], 2)
    ctx.clearRect(0, 0, across, down)
    for (const node of layers()) {
      const at = node.getBoundingClientRect()
      ctx.drawImage(
        node,
        ((at.left - left) * across) / width,
        ((at.top - top) * down) / height,
        (at.width * across) / width,
        (at.height * down) / height,
      )
    }
    const { data } = ctx.getImageData(0, 0, across, down)
    const frame = []
    for (let i = 0; i < data.length; i += 4)
      frame.push(Math.round((data[i] * 2126 + data[i + 1] * 7152 + data[i + 2] * 722) / 2550) / 1000)
    frames.push(frame)
  }
  return frames
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      rooms: { type: 'string' },
      seconds: { type: 'string', default: '4' },
      hour: { type: 'string', default: '19.4' },
      weather: { type: 'string', default: 'auto' },
      gear: { type: 'string', default: '' },
      found: { type: 'string', default: '' },
      on: { type: 'string', default: '' },
      calm: { type: 'boolean' },
      bench: { type: 'string', default: '' },
    },
  })
  const { gearIn } = await import('./gear.mjs')
  const { benchId } = await import('./read.mjs')
  const { studio } = await import('./shoot.mjs')
  const { bench, calm } = values
  const land = positionals[0] ?? (bench && (await benchId(bench)))
  if (!land) throw Error('node tools/lands/flashes.mjs <land>')
  const list = (text) => text.split(',').filter(Boolean)
  const start = {
    land,
    hour: Number(values.hour),
    weather: values.weather,
    gear: gearIn(values.gear),
    found: list(values.found),
    on: list(values.on),
  }
  const wanted = values.rooms?.split(' ').filter(Boolean)
  const desk = await studio({ bench, calm, bare: true })
  let bad = 0
  try {
    await desk.open({ ...start, x: 0, y: 0 })
    const all = await desk.rooms(land)
    const rooms = all.filter(({ at }) => !wanted || wanted.includes(String(at)))
    const away = (room) => (one) => Math.hypot(one.x - room.x, one.y - room.y)
    for (const room of rooms) {
      // Where there is only air she waits in the nearest room with a floor, and the camera goes alone.
      const near = away(room)
      const floors = all.filter(({ falls }) => !falls).sort((a, b) => near(a) - near(b))
      const { x, y } = (room.falls && floors[0]) || room
      await desk.open({ ...start, x, y })
      if (room.falls && floors[0]) await desk.look(room.x, room.y)
      const frames = await desk.page.evaluate(watch, [Number(values.seconds), across, down])
      const found = verdict(frames)
      if (!found) continue
      bad++
      const share = Math.round(found.share * 100) + '%'
      console.log(
        'room ' + room.at + ', second ' + found.second.toFixed(1) + ': ',
        found.danger
          ? 'DANGER, ' + share + ' of a field of view flash more than three times a second'
          : share + ' of the picture flicker more than three times a second',
      )
    }
    console.log(rooms.length + ' rooms watched, ' + (bad || 'none') + ' of them restless')
  } finally {
    if (desk.problems.length) console.error(desk.problems.join('\n'))
    await desk.close()
  }
  if (bad) process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
