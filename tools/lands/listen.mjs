// What a land sounds like, written to a file and drawn.
//
//   node tools/lands/listen.mjs out.png --land burrows --at=-3000,850 --keys "right:240 down:600"
//        [--like mines] [--hour 23] [--gear handheld] [--found a,b] [--wav out.wav]
//   node tools/lands/listen.mjs out.png --voices thud,bell,tune:tide [--tail 0.4]
//   node tools/lands/listen.mjs out.png --voices all
//
// The picture shows, in rows of fifteen seconds, which pitches sound (low ones at the bottom)
// and how loud it is. `--bench name` takes the land from tests/lands/benches/name.js.
import { fileURLToPath } from 'node:url'
import { writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { build } from 'vite'
import { launch } from '../browser.mjs'
import { gearIn } from './gear.mjs'
import { keysOf } from './keys.mjs'
import { benchId } from './read.mjs'

const root = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))
const nobody = '\0bench'

/** Opens a browser that renders sound into memory. Close it when done. */
export async function listener({ bench = '' } = {}) {
  const { output } = /** @type {any} */ (
    await build({
      root: root(''),
      configFile: false,
      publicDir: false,
      envDir: false,
      logLevel: 'silent',
      plugins: [
        {
          name: 'lands-ear',
          enforce: 'pre',
          resolveId(id) {
            if (id === 'virtual:bench')
              return bench ? root('tests/lands/benches/' + bench + '.js') : nobody
          },
          load(id) {
            if (id === nobody) return 'export default null'
          },
        },
      ],
      build: {
        write: false,
        minify: false,
        modulePreload: false,
        rolldownOptions: {
          input: root('tools/lands/ear.mjs'),
          output: { format: 'iife', codeSplitting: false },
        },
      },
    })
  )
  const browser = await launch()
  const problems = []
  // A page of its own for every piece of work, so its sound is gone when it closes.
  async function work(run, input) {
    const page = await browser.newPage()
    page.on('pageerror', (error) => problems.push(error.stack ?? error.message))
    await page.setContent('<!doctype html><title>ear</title>')
    await page.addScriptTag({ content: output[0].code })
    const result = await page.evaluate(run, input)
    await page.close()
    return result
  }
  const unpack = (heard) => ({ ...heard, sides: undefined, ...measured(heard) })
  return {
    problems,
    names: () => work(() => window.ear.names()),
    // A few at a time: minutes of sound at once are more than a small machine can hold.
    voices: async (names, options) => {
      const parts = []
      for (let i = 0; i < names.length; i += 12)
        parts.push(
          unpack(
            await work(
              ([n, o]) => window.ear.voices(n, o),
              [names.slice(i, i + 12), { gap: 3, ...options }],
            ),
          ),
        )
      const sides = ['left', 'right'].map((side) => joined(parts.map((part) => part[side])))
      return { ...parts[0], left: sides[0], right: sides[1], ...measure(sides) }
    },
    scene: async (options) => unpack(await work((o) => window.ear.scene(o), options)),
    picture: async ({ left }, across, names) => {
      const small = Int16Array.from(left, (v) => v * 32767)
      const text = Buffer.from(small.buffer).toString('base64')
      return Buffer.from(
        await work(([r, a, n]) => window.ear.picture(r, a, n), [text, across, names]),
        'base64',
      )
    },
    close: () => browser.close(),
  }
}

const decode = (text) => {
  const bytes = Buffer.from(text, 'base64')
  return new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length))
}

function joined(parts) {
  const all = new Float32Array(parts.reduce((sum, part) => sum + part.length, 0))
  let at = 0
  for (const part of parts) {
    all.set(part, at)
    at += part.length
  }
  return all
}

/** Loudest sample, average level, the drift from the middle and the hardest jump of a stretch. */
export function measure(sides, from = 0, to = sides[0].length) {
  let peak = 0
  let power = 0
  let sum = 0
  let jump = 0
  for (const side of sides)
    for (let i = from; i < to; i++) {
      const v = side[i]
      peak = Math.max(peak, Math.abs(v))
      power += v * v
      sum += v
      // A click is a corner in the wave: it bends sharply where nothing bent before.
      if (i > from + 1) jump = Math.max(jump, Math.abs(v - 2 * side[i - 1] + side[i - 2]))
    }
  const count = 2 * (to - from)
  return { peak, level: Math.sqrt(power / count), drift: Math.abs(sum / count), jump }
}

function measured(heard) {
  const sides = heard.sides.map(decode)
  return { left: sides[0], right: sides[1], ...measure(sides) }
}

function wav({ left, right, rate }) {
  const file = Buffer.alloc(44 + left.length * 4)
  file.write('RIFF', 0)
  file.writeUInt32LE(file.length - 8, 4)
  file.write('WAVEfmt ', 8)
  file.writeUInt32LE(16, 16)
  file.writeUInt16LE(1, 20)
  file.writeUInt16LE(2, 22)
  file.writeUInt32LE(rate, 24)
  file.writeUInt32LE(rate * 4, 28)
  file.writeUInt16LE(4, 32)
  file.writeUInt16LE(16, 34)
  file.write('data', 36)
  file.writeUInt32LE(left.length * 4, 40)
  for (let i = 0; i < left.length; i++) {
    for (const [n, side] of [left, right].entries())
      file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, side[i])) * 32767), 44 + i * 4 + n * 2)
  }
  return file
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      land: { type: 'string' },
      bench: { type: 'string', default: '' },
      at: { type: 'string', default: '0,0' },
      keys: { type: 'string', default: ':1200' },
      like: { type: 'string' },
      hour: { type: 'string', default: '19.4' },
      gear: { type: 'string', default: '' },
      found: { type: 'string', default: '' },
      voices: { type: 'string' },
      tail: { type: 'string', default: '0' },
      wav: { type: 'string' },
    },
  })
  const list = (text) => text.split(',').filter(Boolean)
  const ear = await listener({ bench: values.bench })
  try {
    let heard
    let labels = []
    if (values.voices) {
      const names = values.voices === 'all' ? await ear.names() : list(values.voices)
      const gap = 2.5
      heard = await ear.voices(names, { gap, tail: Number(values.tail) })
      labels = names.map((name, i) => ({ name, at: i * gap }))
      for (const [i, name] of names.entries()) {
        const { peak, level } = measure(
          [heard.left, heard.right],
          Math.floor(i * gap * heard.rate),
          Math.floor((i + 1) * gap * heard.rate),
        )
        console.log(name.padEnd(14), 'peak', peak.toFixed(3), 'level', level.toFixed(4))
      }
    } else {
      const [x, y] = values.at.split(',').map(Number)
      const keys = keysOf(values.keys)
      // The whole walk is written down before the first sound of it is made.
      if (keys.some(({ until }) => until)) throw Error('listen.mjs only counts steps, like right:120')
      heard = await ear.scene({
        land: values.land ?? (values.bench && (await benchId(values.bench))),
        x,
        y,
        keys,
        like: values.like,
        hour: Number(values.hour),
        gear: gearIn(values.gear),
        found: list(values.found),
      })
      console.log(heard.heard.join(' ').slice(0, 600))
    }
    const { peak, level, drift, jump, scripted, whole } = heard
    console.log({ peak, level, drift, jump, scriptMs: scripted, renderMs: whole })
    writeFileSync(positionals[0], await ear.picture(heard, 15, labels))
    if (values.wav) writeFileSync(values.wav, wav(heard))
  } finally {
    if (ear.problems.length) console.error(ear.problems.join('\n'))
    await ear.close()
  }
}
