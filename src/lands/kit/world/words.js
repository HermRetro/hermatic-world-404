import { eighth } from '../tunes.js'
import { speak, listen } from '../text/speech.js'
import { unfold } from '../text/paper.js'
import { travel, carried } from './waves.js'

/** Her feet are heard as what they walk on, not as a word somebody called out. */
export const trodden = new Set(['step', 'land'])
const lingers = 1.4

/**
 * Something that was called out.
 * @typedef {{
 *   name: string, x: number, y: number, range: number, at: number,
 *   by: any, from: any, through: any[],
 *   note?: number, voice?: string, sound?: string, shown?: boolean, wave?: any,
 *   size?: number, pitch?: number,
 * }} Call
 */

/** What can be heard, what is said and what she reads. */
export function words(w) {
  w.rings = []
  w.waves = []
  w.notes = []
  // Sounds that last as long as somebody goes on asking for them, by name.
  w.held = new Map()
  // How far the music is through its bar, from 0 to 1, and how many seconds a bar takes.
  // Whoever plays the music sets both right.
  w.bar = 0
  w.barLong = 8 * eighth

  let last = 0
  const slow = travel(w)

  w.noise = (sound, x, y, more) => {
    if (w.noises.length < 24) w.noises.push({ sound, x, y, ...more })
  }

  /** One thing hears one call. What has passed a sound on does not hear it again. */
  w.tell = (it, call) => {
    // Sounds cross between today and what lies behind it, but not between the other pages.
    if (call.through.includes(it) || !w.sideOf(it)) return
    it.kind.hear(it, w, call)
  }

  /**
   * Something audible happened. Whoever can hear it decides what that means.
   * `more` goes along to whoever hears it:
   *
   * - `note`   a step of the scale for what rings, 0 is the lowest of five
   * - `sound`  how it sounds, if that is not its name: every bell is called `bell`
   * - `voice`  whatever a land tells its sounds apart by
   * - `after`  the call this one answers or passes on. Nothing hears its own echo that way, and
   *            what is passed on under the same name keeps its note, voice and sound
   * - `shown`  the caller draws it, so it needs no ring of its own
   * @returns {Call | null} null where nothing can be heard at all
   */
  w.call = (name, x, y, by = null, range = 260, { after = null, ...more } = {}) => {
    const land = w.plane.landAt(x, y)
    const law = land?.def.hears
    if (law?.deaf?.(x, y, w, land)) return null
    /** @type {Call} */
    const call = {
      ...(after?.name === name && { note: after.note, voice: after.voice, sound: after.sound }),
      ...more,
      name,
      x,
      y,
      by,
      range,
      at: w.time,
      from: after?.from ?? by,
      through: [...(after?.through ?? []), by],
    }
    if (law) slow.begin(call, land)
    else if (!trodden.has(name)) w.noise(call.sound ?? name, x, y, carried(call))
    if (!trodden.has(name)) w.rings.push(call)
    for (const it of w.awake) {
      if (!it.kind.hear || (law && it.land === land)) continue
      if (Math.hypot(it.x - x, it.y - it.h / 2 - y) <= range + (it.keen ?? 0)) w.tell(it, call)
    }
    return call
  }

  /**
   * A thing sounds a note, and shows at one of five heights which one it was: low notes low.
   * Everything that has a pitch does it this way, so that nobody needs to hear to follow a tune.
   * Takes `name`, `up` (pixels over its foot), `over` (how much higher the marks stand), `aside` and
   * `range` besides what `w.call` takes.
   * @param {any} it
   * @param {number} note
   * @param {{ name?: string, up?: number, over?: number, aside?: number, range?: number, color?: string, [more: string]: any }} [how]
   */
  w.play = (
    it,
    note,
    { name = 'bell', up = it.h, over = 0, aside = 0, range = 260, color, ...more } = {},
  ) => {
    const x = it.x + aside
    const y = it.y - up
    if (w.notes.length > 23) w.notes.shift()
    w.notes.push({ x, y: y - over, note, by: it, at: w.time, color })
    return w.call(name, x, y, it, range, { note, shown: true, ...more })
  }

  /**
   * A sound that follows a value: `w.hold('wire', { pitch: 2.5, gain: 0.4 })`, asked for in every
   * step. It is gone a tenth of a second after the last time. See `held.js` for the names.
   *
   * - `pitch`  steps of the scale, also between two of them
   * - `gain`   0 to 1
   * - `at`     for a sound that is a sequence: how far along it is, forwards or backwards
   * - `x`, `y`, `range`  where it comes from; without them it is everywhere
   * - `id`     tells two of the same name apart
   */
  w.hold = (sound, { id = '', ...how } = {}) => {
    w.held.set(sound + ' ' + id, { sound, pitch: 0, gain: 1, ...how, asked: w.time })
  }

  /** One step of whatever is being said or still rings. */
  w.hush = () => {
    listen(w)
    slow.step()
    w.bar = (w.bar + (w.time - last) / w.barLong) % 1
    last = w.time
    while (w.rings.length && w.time - w.rings[0].at > lingers) w.rings.shift()
    while (w.notes.length && w.time - w.notes[0].at > lingers) w.notes.shift()
    for (const [key, { asked }] of w.held) if (w.time - asked > 0.1) w.held.delete(key)
  }
  /** Nothing of what was under way is heard any more: another game begins. */
  w.silence = () => {
    w.rings.length = w.waves.length = w.notes.length = w.noises.length = 0
    w.held.clear()
  }

  // A list of texts follow each other. A murmur is not meant for her.
  w.say = (text, it = null, how) => {
    if (w.line) w.line.over = true
    w.line = speak(w, text, it, how)
  }
  w.read = (paper) => {
    w.paper = unfold(w, paper)
  }
}

/** She holds a paper: turns its leaves or puts it away. */
export function leaf(w, input) {
  const { paper } = w
  const last = (paper.leaves?.length ?? 1) - 1
  if (input.left && !paper.held && paper.leaf > 0) {
    paper.leaf--
    w.event = 'leaf'
  } else if (input.right && !paper.held && paper.leaf < last) {
    paper.leaf++
    w.event = 'leaf'
  } else if (input.use) {
    if (paper.leaf < last) paper.leaf++
    else w.paper = null
    w.event = 'leaf'
  } else if (input.jump || input.drop || input.upTap) {
    w.paper = null
    w.event = 'leaf'
  }
  paper.held = input.left || input.right
}
