import { read } from './parts/flags/grammar.js'
import { strikeAll } from './parts/flags/line.js'
import { talks } from './texts.js'

// What Ada and Bram say to each other all day long, one line each, and everybody can see it. The puffins do what is
// said, so whoever watches for a while knows what the flags mean.
const [says, after, pause] = [7, 2, 10]
const clipsOf = (text) => text.toLowerCase().split(' ')
const spoken = Object.fromEntries(
  Object.entries(talks).map(([name, lines]) => [
    name,
    lines.map(([who, text]) => ({ who, clips: clipsOf(text), read: read(clipsOf(text)) })),
  ]),
)
const she = clipsOf('SHE')
spoken.answer = ['ada', 'bram'].map((who) => ({ who, clips: she, read: read(she) }))
const usual = ['kettle', 'balloon', 'kite', 'ship', 'dip', 'search']

function choose(land, w, talk) {
  if (talk.answer) {
    talk.answer = false
    return 'answer'
  }
  talk.turn++
  // Until somebody answers they ask for her every third time, and first of all.
  if (!w.on(land, 'answered') && talk.turn % 3 === 1) return 'visitor'
  const evening = w.on(land, 'sent:ada') && w.on(land, 'sent:bram') && w.hour() > 18
  if (evening && talk.turn % 4 === 0) return 'evening'
  talk.usual = (talk.usual + 1) % usual.length
  return usual[talk.usual]
}

// One step of their talk. `land.state.talk.now` is what flies at this moment, `{ who, clips, read }`, or null.
function converse(land, w, dt) {
  const talk = (land.state.talk ??= {
    turn: 0,
    usual: -1,
    name: '',
    phase: 3,
    t: pause - 1.5,
    now: null,
  })
  talk.t += dt
  if (talk.phase === 3) {
    if (talk.t < pause && !talk.answer) return
    talk.name = choose(land, w, talk)
    talk.phase = 0
  } else if (talk.t < [says, after, says][talk.phase]) return
  else talk.phase++
  talk.t = 0
  talk.now = talk.phase === 1 || talk.phase === 3 ? null : spoken[talk.name][talk.phase / 2]
}

/**
 * Every step of the land. When she has gone for good, what she hoisted is taken down, and a thing whose kind has
 * `left(it, w)` goes to its first place, unseen.
 */
export function keepers(land, w, dt) {
  converse(land, w, dt)
  const { x, y } = w.hero
  const here = x > land.left && x < land.right && y > land.top - 64 && y < land.bottom + 64
  land.state.away = here ? 0 : (land.state.away ?? 0) + dt
  if (land.state.away > 1 && land.state.away - dt <= 1) {
    strikeAll(land)
    for (const it of land.things) it.kind.left?.(it, w)
  }
}

/** She has said where she is. They answer at once. */
export function answered(land) {
  const { talk } = land.state
  if (talk) Object.assign(talk, { answer: true, phase: 3, now: null, t: 0 })
}

/** She said something of herself, but not where she is: they ask again at once. */
export function wonder(land, w) {
  const { talk } = land.state
  if (!talk || w.on(land, 'answered')) return
  Object.assign(talk, { turn: 0, phase: 3, now: null, t: pause - 2 })
}
