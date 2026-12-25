import { caughtAt } from '../../character/acts.js'
import { voices } from './voices.js'

// Gestures the old trails have no sound of their own for.
const gestures = new Set(
  'lift drop throw light gear found secret square mend read leaf talk plug unplug play record rewind'.split(
    ' ',
  ),
)

function answered(h, event, noises) {
  const close = ({ x = h.x, y = h.y }) => Math.hypot(x - h.x, y - h.y) < 90
  return noises.some((one) => one.sound === event || (/^(operate|play)$/.test(event) && close(one)))
}

const loadOf = (it) => ({
  weight: it?.weight,
  material: it?.steps ?? it?.kind?.steps ?? (it?.what === 'stone' ? 'stone' : 'wood'),
})

/** The hand and the load can touch at different times. */
export function hands(say) {
  let umbrella = false
  let held = false
  let load
  let top
  let settling
  let falling

  function gesture(w, h, time, event) {
    if (event === 'ride' && h.ride?.phase === 'in') return
    if (event === 'operate' && h.hold?.stance === 'crank')
      return say('grip', 0.46, { material: 'metal' })
    if (event === 'lift') {
      const it = w.carried
      if (it && !w.reduced) settling = { it, at: time + caughtAt(it.weight) }
      return say('lift', 0.52, loadOf(it))
    }
    if (event === 'drop') {
      if (top?.slide) falling = top
      else say('drop', 0.45, loadOf(top))
      return
    }
    if (event === 'throw') return say('throw', 0.48, loadOf(load))
    say(event, 0.9)
  }

  return (w, h, time, event, noises, land, silent = false) => {
    const open = w.gear?.tools?.umbrella?.open > 0
    const handheld = h.looking || h.recording
    if (silent || w.rewinding) {
      settling = falling = null
    } else {
      // The canopy itself rustles when it finishes opening.
      if (open !== umbrella) say(open ? 'umbrella' : 'fold-up', 0.44)
      if (handheld && !held) say('handheld', 0.68)
      if (settling && settling.it !== w.carried) settling = null
      if (falling && (falling === w.carried || falling.gone)) falling = null
      if (falling && !falling.slide) {
        say('drop', 0.45, loadOf(falling))
        falling = null
      }
      if (
        event &&
        (gestures.has(event) || (land && Object.hasOwn(voices, event))) &&
        !answered(h, event, noises)
      )
        gesture(w, h, time, event)
      if (settling && time >= settling.at) {
        say('catch', 0.7, loadOf(settling.it))
        settling = null
      }
    }
    umbrella = open
    held = handheld
    load = w.carried
    top = load?.others?.at(-1) ?? load
  }
}
