import { clamp } from '@hermretro/hermatic-engine/core/math'
import { lastingNotes, lastingWeb } from './lasting.js'

// Where the sounds of the lands leave the game. A browser gets struck sounds
// that fade like real ones, narrow bands of noise and a cave that answers. The
// desktop player gets the same sounds through the simpler voices of its bridge.
const most = 34
const silent = 0.0004
const times = [0.031, 0.043, 0.059]

/**
 * One tone of a voice. For noise `hz` is the middle of its band.
 * @typedef {{ wave?: string, hz?: number, to?: number, duration?: number, attack?: number,
 *   delay?: number, gain?: number, cutoff?: number, band?: number, fall?: boolean }} Tone
 */

// A narrow band lets little of the noise through, so it is lifted to be as loud as it is written.
const lift = (hz, band) => clamp(Math.sqrt((7000 * band) / hz), 1, 5)

function browserOutput(context) {
  let desk = null
  let noise = null
  let sounding = 0
  let last = {}

  function hiss() {
    if (noise) return noise
    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
    const data = noise.getChannelData(0)
    let seed = 40404
    for (let i = 0; i < data.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      data[i] = seed / 2147483648 - 1
    }
    return noise
  }

  function gain(value, to) {
    const node = context.createGain()
    node.gain.value = value
    node.connect(to)
    return node
  }

  function filter(type, hz, q, to) {
    const node = context.createBiquadFilter()
    node.type = type
    node.frequency.value = hz
    node.Q.value = q
    node.connect(to)
    return node
  }

  // Three short delays pass a sound around in a ring and lose its brightness
  // on the way. The walls of the room set how long that takes.
  function cave(to) {
    const back = gain(0, to)
    const lines = times.map((time, i) => {
      const side = context.createStereoPanner()
      side.pan.value = [-0.7, 0.7, 0][i]
      side.connect(back)
      const delay = context.createDelay(0.6)
      delay.delayTime.value = time
      delay.connect(side)
      return delay
    })
    const turns = lines.map((line, i) => {
      const turn = gain(0.4, lines[(i + 1) % lines.length])
      line.connect(filter('lowpass', 2600, -3, turn))
      return turn
    })
    return { mouth: filter('highpass', 180, -3, lines[0]), back, lines, turns }
  }

  function open() {
    const out = gain(1, context.destination)
    // Headphones on, the small sounds of a place stay behind a closed window.
    const effects = gain(0, out)
    const window = filter('lowpass', 1200, -3, out)
    const ambience = gain(0, window)
    const echo = cave(effects)
    desk = { out, window, effects, ambience, echo }
    last = {}
    return desk
  }

  // What has just been opened starts out right, everything later glides there.
  const toward = (name, param, value, slow) => {
    const before = last[name]
    if (before !== undefined && Math.abs(before - value) <= Math.abs(value) * 0.01) return
    last[name] = value
    if (before === undefined) param.value = value
    else param.setTargetAtTime(value, context.currentTime, slow)
  }

  function sing(tone, start, into, ended) {
    const { wave = 'sine', hz = 440, to = hz, duration = 0.2, cutoff = 0, band = 0 } = tone
    const attack = clamp(tone.attack ?? 0.004, 0.002, duration * 0.95)
    const end = start + duration
    const level = context.createGain()
    // Closed until it begins, or its very first sample slips through as a click.
    level.gain.value = 0
    let source
    let head = level
    if (cutoff && cutoff < 15000) head = filter('lowpass', cutoff, -3, head)
    if (wave === 'noise') {
      source = context.createBufferSource()
      source.buffer = hiss()
      source.loop = true
      head = filter('bandpass', hz, band || 0.7, head)
      head.frequency.setValueAtTime(hz, start)
      if (to !== hz) head.frequency.exponentialRampToValueAtTime(to, end)
    } else {
      source = context.createOscillator()
      source.type = wave
      source.frequency.setValueAtTime(hz, start)
      if (to !== hz) source.frequency.exponentialRampToValueAtTime(to, end)
    }
    source.connect(head)
    level.connect(into)
    const peak = tone.gain * (wave === 'noise' ? lift(hz, band || 0.7) : 1)
    level.gain.setValueAtTime(0, start)
    level.gain.linearRampToValueAtTime(peak, start + attack)
    if (tone.fall && peak > 0) level.gain.exponentialRampToValueAtTime(peak * 0.004, end - 0.003)
    level.gain.linearRampToValueAtTime(0, end)
    source.onended = () => {
      source.disconnect()
      level.disconnect()
      sounding--
      ended()
    }
    sounding++
    // Every hiss starts somewhere else in the same two seconds.
    source.start(start, ...(wave === 'noise' ? [(start * 0.37) % 1.9] : []))
    source.stop(end + 0.01)
    return source
  }

  const playing = new Set()

  // A source that goes on until it is told otherwise, silent at first.
  const lasting = lastingWeb(context, ({ wave = 'sine', hz, cutoff, band = 0.7 }, into) => {
    const noisy = wave === 'noise'
    const level = gain(0, into)
    const source = noisy ? context.createBufferSource() : context.createOscillator()
    let head = level
    if (cutoff) head = filter('lowpass', cutoff, -3, head)
    if (noisy) {
      source.buffer = hiss()
      source.loop = true
      head = filter('bandpass', hz, band, head)
    } else {
      source.type = wave
      source.frequency.value = hz
    }
    source.connect(head)
    source.start()
    return {
      source,
      level,
      pitch: noisy ? head.frequency : source.frequency,
      lift: noisy ? lift(hz, band) : 1,
    }
  })

  return {
    /** Plays the tones of one sound from one place. */
    play(tones, { gain: loud = 1, pan = 0, cutoff = 16000, tail = 0 }, bus = 'effects') {
      // A device that is still asleep would play everything at once when it wakes.
      if (context.state !== 'running' || !tones.length || sounding + tones.length > most) return false
      const { [bus]: into, echo } = desk ?? open()
      const side = context.createStereoPanner()
      side.pan.value = pan
      side.connect(into)
      const level = gain(loud, side)
      const send = tail > 0.01 && gain(tail, echo.mouth)
      if (send) level.connect(send)
      const head = cutoff < 15000 ? filter('lowpass', cutoff, -3, level) : level
      let left = tones.length
      const now = context.currentTime
      for (const tone of tones) {
        const source = sing(tone, now + (tone.delay ?? 0), head, () => {
          playing.delete(source)
          if (--left) return
          for (const node of [head, level, side, send]) node && node.disconnect()
        })
        playing.add(source)
      }
      return true
    },
    /** Begins a sound that lasts, or turns it higher, lower, louder or softer. */
    hold(key, tones, place) {
      if (context.state === 'running') lasting.hold(key, tones, place, () => (desk ?? open()).effects)
    },
    release: lasting.release,
    /** How loud things are, how far the window stands open and how large the room is. */
    levels({ effects, ambience, open: wide, size }) {
      if (context.state !== 'running') return
      const { window, echo, ...buses } = desk ?? open()
      toward('effects', buses.effects.gain, effects, 0.06)
      toward('ambience', buses.ambience.gain, ambience, 0.12)
      toward('window', window.frequency, 1200 * 13 ** wide, 0.12)
      if (Math.abs((last.size ?? -9) - size) < 0.04) return
      last.size = size
      const now = context.currentTime
      for (const [i, line] of echo.lines.entries())
        line.delayTime.setTargetAtTime(times[i] * (1 + 5 * size), now, 0.3)
      for (const turn of echo.turns) turn.gain.setTargetAtTime(0.45 + 0.3 * size, now, 0.3)
      echo.back.gain.setTargetAtTime(0.8, now, 0.1)
    },
    stop() {
      if (!desk) return
      lasting.stop()
      const { out, echo } = desk
      const now = context.currentTime
      out.gain.setValueAtTime(1, now)
      out.gain.linearRampToValueAtTime(0, now + 0.02)
      for (const turn of echo.turns) turn.disconnect()
      for (const source of playing) source.stop(now + 0.03)
      if (!playing.size) out.disconnect()
      playing.clear()
      desk = null
    },
  }
}

// The bridge knows straight fades and one lowpass. A fall becomes a shorter
// straight one, and a cave repeats the sound twice instead of ringing.
function plain(tone, { gain, pan, cutoff }) {
  const { band, fall, ...rest } = tone
  const noise = tone.wave === 'noise'
  return {
    ...rest,
    duration: clamp(tone.duration * (fall ? 0.55 : 1), 0.02, 8),
    gain: tone.gain * gain,
    pan,
    cutoff: Math.max(60, Math.min(cutoff, tone.cutoff ?? 16000, noise ? tone.hz * 1.7 : 16000)),
  }
}

function bridgeOutput(sound) {
  let level = { effects: 1, ambience: 0.5, open: 0, size: 0 }
  const lasting = lastingNotes((tone, place) => sound.note(plain(tone, place)))
  return {
    ...lasting,
    play(tones, place, bus = 'effects') {
      const quiet = bus === 'ambience'
      const { gain = 1, pan = 0, cutoff = 16000, tail = 0 } = place
      // Its notes all leave on the effects channel, so the difference is made here.
      const loud = quiet ? (gain * level.ambience) / Math.max(0.01, level.effects) : gain
      const clear = quiet ? Math.min(cutoff, 1200 * 13 ** level.open) : cutoff
      for (const tone of tones) sound.note(plain(tone, { gain: loud, pan, cutoff: clear }))
      if (tail < 0.2 || !tones.length) return true
      for (const [n, tone] of [tones[0], tones[0]].entries()) {
        const delay = (tone.delay ?? 0) + (n + 1) * (0.12 + 0.3 * level.size)
        const far = { gain: loud * tail * 0.5 ** (n + 1), pan: -pan * 0.6, cutoff: clear * 0.3 }
        sound.note(plain({ ...tone, delay }, far))
      }
      return true
    },
    levels(next) {
      level = next
    },
  }
}

/** What was wrong with the sounds that were left out, for the tests: `play hz`, `hold pan`. */
export const leftOut = new Set()

// A browser throws at a pitch, a length or a volume that is no number, and the whole game would stand still.
const heights = ['hz', 'to', 'cutoff', 'band']
const numbers = [...heights, 'duration', 'attack', 'delay', 'gain', 'pan', 'tail']
const wrongIn = (part) =>
  numbers.find((name) => part[name] !== undefined && !Number.isFinite(part[name])) ??
  heights.find((name) => part[name] < 0) ??
  ['hz', 'to'].find((name) => part[name] === 0)

function sane(way, tones, place) {
  const wrong = [...tones, place].map(wrongIn).find(Boolean)
  if (wrong) leftOut.add(way + ' ' + wrong)
  return !wrong
}

/** Opens the way out: the given audio context, or the bridge of the desktop player. */
export function output(sound, context) {
  /** @type {ReturnType<typeof browserOutput> & { step?: (dt: number) => void }} */
  const out = context ? browserOutput(context) : bridgeOutput(sound)
  return {
    ...out,
    play: (tones, place, bus) => sane('play', tones, place) && out.play(tones, place, bus),
    hold: (key, tones, place) => sane('hold', tones, place) && out.hold(key, tones, place),
  }
}

/** Whether a sound of this strength is worth starting at all. */
export const audible = (gain) => gain > silent * 10
