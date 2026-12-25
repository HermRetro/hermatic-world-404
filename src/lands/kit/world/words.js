import { speak, listen } from '../text/speech.js'
import { unfold } from '../text/paper.js'

/** What can be heard, what is said and what she reads. */
export function words(w) {
  w.rings = []

  w.noise = (sound, x, y, more) => {
    if (w.noises.length < 24) w.noises.push({ sound, x, y, ...more })
  }
  // Something audible happened. Whoever can hear it decides what that means.
  w.call = (name, x, y, by = null, range = 260) => {
    w.noise(name, x, y, { range: range * 1.4 })
    w.rings.push({ name, x, y, range, at: w.time })
    for (const it of w.awake) {
      if (it === by || !it.kind.hear || !w.sideOf(it)) continue
      if (Math.hypot(it.x - x, it.y - it.h / 2 - y) <= range + (it.keen ?? 0))
        it.kind.hear(it, w, { name, x, y, by })
    }
  }
  /** One step of whatever is being said or still rings. */
  w.hush = () => {
    listen(w)
    while (w.rings.length && w.time - w.rings[0].at > 1.4) w.rings.shift()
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
