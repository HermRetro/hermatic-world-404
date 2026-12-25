import { voices } from './voices.js'

// The chair that is turned to the wall. It is warm. To whoever sits on it and sings or strikes something the
// mouth answers in two voices, and then in a third that nobody here has.
const [settles, wait] = [0.6, 3.4]
const names = Object.keys(voices)

const kind = {
  start(it) {
    it.due = null
    it.told = 0
  },
  hear(it, w, call) {
    const h = w.hero
    const sung = call.voice || call.name.startsWith('tune:')
    if (!sung || it.due || it.told === w.visits(it.land.id) || call.name === 'echo') return
    if (!(h.sit > settles) || Math.abs(h.x - it.x) > 16 || Math.abs(h.y - it.y) > 6) return
    const heard = names.indexOf(call.voice)
    it.due = {
      at: w.time + wait,
      parts: [heard < 0 ? 0 : (heard + 1) % 3, heard < 0 ? 2 : (heard + 2) % 3],
    }
  },
  step(it, w) {
    if (!it.due || w.time < it.due.at) return
    const voice = names[it.due.parts.shift()]
    const mouth = it.land.things.find((one) => one.name === it.mouth)
    mouth.spoke = w.time
    // It has a name of its own, so that no stone takes it for hers and the mouth does not say it again.
    w.play(mouth, voices[voice].note, {
      name: 'aunt',
      sound: 'voice',
      up: mouth.h / 2,
      over: 90,
      range: 300,
    })
    it.due.at = w.time + 0.9
    if (it.due.parts.length) return
    it.due = null
    it.told = w.visits(it.land.id)
    w.keep(it)
  },
}

/** `mouth` the id of the face that sings with her, once in a visit. */
export const thirdVoice = (options) => ({ kind, w: 18, h: 30, free: true, ...options })
