import { read } from './grammar.js'

// Ada's little signal carries the last sentence she actually sent. It cannot
// invent the missing half of a sentence, or make a weather word travel inland.
export function remember(it) {
  if (it.bare || !it.clips.some(Boolean) || !read(it.clips)) return
  it.land.state.sent = [...it.clips]
}

export function handsFree(wordsOf, lower, hoist) {
  return {
    acceptsTool(it, w, tool) {
      if (it.hand) return false
      if (tool === 'umbrella') return it.up && it.calm && !it.draft && w.meets(it, it.calm)
      if (tool === 'key') return !it.up && (it.bare || it.clips.some(Boolean))
      return !it.bare
    },
    touchedBy: {
      // Compose on the clips and step away. The key releases the rope
      // after three seconds. Taking the line back cancels the launch.
      key(it, w) {
        hoist(it, w)
      },
      flag(it, w) {
        if (it.up && it.hers) {
          lower(it, w)
          return
        }
        if (!it.clips.some(Boolean) || it.up) {
          const copy = it.land.state.sent ?? ['she', null, null, null]
          const words = wordsOf(it,w)
          if (!copy.every(one => !one || words.includes(one))) {
            w.noise('puffin', it.x, it.y, { pitch: 0.76 })
            return 'locked'
          }
          if (it.up) lower(it,w)
          it.clips = [...copy]
        }
        hoist(it, w)
      },
      umbrella(it,w) {
        // Enough air for the five stamps and one pull. When the flags
        // go slack again the tackle can run back out.
        it.draft = 11
        w.call('flap',it.x,it.y-40,it,160)
      },
    },
  }
}
