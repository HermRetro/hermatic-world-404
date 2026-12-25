import { newGame, advance, step } from '../../src/game/index.js'
import { lands, landPack } from '../../src/stream/rules.js'
import { setTime } from '../../src/nature/simulation.js'
import { master } from '../../src/frontier/audio/mix.js'
import { soundtrack } from '../../src/frontier/audio.js'
import { voiceOf, voices } from '../../src/lands/sound/voices.js'
import { output } from '../../src/lands/sound/output.js'
import { played } from '../../src/lands/sound/played.js'
import { foundOf } from './gear.mjs'
import bench from 'virtual:bench'

// The page behind listen.mjs: the real game, heard by a context that renders into memory.
const rate = 44100
const block = 128

// Runs `frame(n)` sixty times a second of rendered sound.
async function render(seconds, frame) {
  const offline = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate)
  const context = new Proxy(offline, {
    get(target, key) {
      if (key === 'state') return 'running'
      const value = Reflect.get(target, key, target)
      return typeof value === 'function' ? value.bind(target) : value
    },
  })
  const frames = Math.floor(seconds * 60)
  let spent = 0
  const at = (n) => (Math.round((n * rate) / 60 / block) * block) / rate
  // A failed frame must reject the render instead of leaving it suspended.
  let failed
  const failure = new Promise((_, reject) => (failed = reject))
  const visit = async (n) => {
    const start = performance.now()
    frame(n, context)
    spent += performance.now() - start
    if (n + 1 < frames)
      offline
        .suspend(at(n + 1))
        .then(() => visit(n + 1))
        .catch(failed)
    if (n) offline.resume()
  }
  await visit(0)
  const start = performance.now()
  const buffer = await Promise.race([offline.startRendering(), failure])
  return { buffer, scripted: spent / seconds, whole: (performance.now() - start) / seconds }
}

function pack({ buffer, scripted, whole }) {
  const sides = [0, 1].map((n) => buffer.getChannelData(n))
  const text = sides.map((side) => {
    const bytes = new Uint8Array(side.buffer)
    let out = ''
    for (let i = 0; i < bytes.length; i += 32768)
      out += String.fromCharCode(...bytes.subarray(i, i + 32768))
    return btoa(out)
  })
  return { sides: text, rate, scripted, whole }
}

window.ear = {
  names: () => Object.keys(voices),
  /** One voice after another, `gap` seconds apart, as loud as beside her. */
  async voices(names, { gap = 3, tail = 0, more = {} } = {}) {
    let out
    return pack(
      await render(names.length * gap, (n, context) => {
        out ??= output(null, master(context))
        out.levels({ effects: 0.416, ambience: 0.32, open: 1, size: 0.5 })
        if (n % (gap * 60)) return
        const name = names[n / (gap * 60)]
        out.play(played(name) ?? voiceOf(name, more), { gain: 1, tail })
      }),
    )
  },
  /** The game itself. `like` gives a bench the music of another land. */
  async scene({ land, x, y, keys, hour = 19.4, found = [], gear = [], like, seen = [], trail = false }) {
    const g = newGame()
    g.started = true
    setTime(g.world, { hour })
    const w = lands().wake(g, { found: [...found, ...foundOf(gear)], seen })
    const def = bench && bench.id === land ? { ...bench } : land && { ...landPack(land).default }
    if (like) def.sound = { like }
    if (def) w.raise(def)
    if (def && !trail) lands().visit(g, { land, x, y })
    const real = window.AudioContext
    const sound = soundtrack()
    const list = keys.flatMap((one) => Array.from({ length: one.ticks }, (_, i) => [one.keys, !i]))
    let i = 0
    const heard = []
    const result = await render(list.length / 120, (_, context) => {
      if (!i) {
        window.AudioContext = /** @type {any} */ (
          function () {
            return context
          }
        )
        sound.resume()
        window.AudioContext = real
      }
      let event
      for (let k = 0; k < 2 && i < list.length; k++, i++) {
        const [on, first] = list[i]
        const has = (key) => on.includes(key)
        event =
          advance(g, {
            left: has('left'),
            right: has('right'),
            up: has('up'),
            down: has('down'),
            held: has('jump'),
            holdUse: has('use'),
            jump: first && has('jump'),
            use: first && has('use'),
            upTap: first && has('up'),
            drop: first && has('down'),
          }) ?? event
      }
      for (const one of w.noises) heard.push(one.sound)
      if (event) heard.push('<' + event + '>')
      sound.update(g, step * 2, event)
    })
    return { ...pack(result), heard, land: g.land, x: g.hero.x, y: g.hero.y }
  },
  /** Draws both the wave and what is in it, one row of `across` seconds under the other. */
  picture(text, across = 15, names = []) {
    const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
    const data = new Int16Array(bytes.buffer)
    const wide = 1200
    const high = 190
    const rows = Math.ceil(data.length / rate / across)
    const page = document.createElement('canvas')
    page.width = wide
    page.height = rows * high
    const ctx = page.getContext('2d', { willReadFrequently: true })
    ctx.fillStyle = '#11172f'
    ctx.fillRect(0, 0, page.width, page.height)
    const size = 2048
    const step = (across * rate) / wide
    const cos = Float32Array.from({ length: size }, (_, i) => Math.cos((2 * Math.PI * i) / size))
    const sin = Float32Array.from({ length: size }, (_, i) => Math.sin((2 * Math.PI * i) / size))
    const low = 40
    const bands = 120
    // Sixty-four shades from a whisper to loud.
    for (let i = 0; i < 64; i++) {
      const level = i / 63
      ctx.fillStyle = `hsl(${265 - 230 * level} ${60 + 30 * level}% ${8 + 62 * level}%)`
      ctx.fillRect(i, 0, 1, 1)
    }
    ctx.fillStyle = '#11172f'
    ctx.fillRect(0, 0, 1, 1)
    const shades = ctx.getImageData(0, 0, 64, 1).data
    const re = new Float32Array(size)
    const im = new Float32Array(size)
    for (let px = 0; px < wide * rows; px++) {
      const from = Math.floor(px * step)
      if (from >= data.length) break
      const x = px % wide
      const top = Math.floor(px / wide) * high
      let peak = 0
      for (let i = 0; i < step; i++) peak = Math.max(peak, Math.abs(data[from + i] ?? 0) / 32767)
      for (let i = 0; i < size; i++) {
        let j = 0
        for (let k = 0; k < 11; k++) j |= ((i >> k) & 1) << (10 - k)
        re[j] = ((data[from + i - size / 2] ?? 0) / 32767) * (0.5 - 0.5 * cos[i])
        im[j] = 0
      }
      for (let half = 1; half < size; half *= 2)
        for (let i = 0; i < size; i += half * 2)
          for (let k = 0; k < half; k++) {
            const w = (k * size) / (half * 2)
            const a = i + k
            const b = a + half
            const tr = re[b] * cos[w] + im[b] * sin[w]
            const ti = im[b] * cos[w] - re[b] * sin[w]
            re[b] = re[a] - tr
            im[b] = im[a] - ti
            re[a] += tr
            im[a] += ti
          }
      const column = ctx.createImageData(1, bands)
      for (let n = 0; n < bands; n++) {
        const hz = low * (14000 / low) ** (n / bands)
        const next = low * (14000 / low) ** ((n + 1) / bands)
        let most = 0
        for (let k = Math.floor((hz * size) / rate); k <= Math.ceil((next * size) / rate); k++)
          most = Math.max(most, Math.hypot(re[k], im[k]))
        const level = Math.max(0, Math.min(1, (20 * Math.log10(most / 512 + 1e-9) + 90) / 65))
        const shade = 4 * Math.round(63 * level)
        column.data.set(shades.subarray(shade, shade + 4), 4 * (bands - 1 - n))
      }
      ctx.putImageData(column, x, top)
      const h = Math.max(1, Math.round(peak * 220))
      ctx.fillStyle = '#ffcc87'
      ctx.fillRect(x, top + 156 - Math.min(30, h), 1, Math.min(60, h * 2))
    }
    ctx.font = '10px monospace'
    ctx.fillStyle = '#ffffff'
    for (const { name, at } of names) {
      const px = Math.floor((at * rate) / step)
      ctx.fillText(name, (px % wide) + 2, Math.floor(px / wide) * high + 10)
      ctx.fillRect(px % wide, Math.floor(px / wide) * high, 1, 12)
    }
    return page.toDataURL('image/png').split(',')[1]
  },
}
