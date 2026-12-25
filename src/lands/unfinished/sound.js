import { coloured } from './behind/country.js'

// One plucked string and a piano that leaves out every fourth note. Every drawing that has ink puts one back; four are
// all that pots can do.
export const sound = {
  like: 'unfinished',
  air: 'drawing',
  steps: { 1: 'paper', 2: 'wood', 3: 'paper', 4: 'paper', 5: 'paper', 6: 'metal', boards: 'wood' },
}

const inked = (land) => Math.min(1, land.kept.fills.length / 4)

export const music = (_w, land) => ({ whole: inked(land), mix: { second: 0.55 + 0.45 * inked(land) } })

/** Only air at the end of the paper, until the colours come: then all of it, and nothing left out. */
export const lastLine = (_w, land) => {
  const n = coloured(land)
  return { whole: 1, room: 'hall', mix: { lead: n, second: n, floor: n, beat: 0, run: n } }
}
/** From below the music comes through the paper. */
export const under = (_w, land) => ({
  whole: inked(land),
  room: 'wall',
  mix: { beat: 0.3, run: 0, second: 0.4 },
})
/** The quiet room: the string alone. */
export const alone = (_w, land) => ({ whole: inked(land), mix: { second: 0, beat: 0, run: 0.3 } })
/** Where the pencil works it keeps the beat. */
export const working = (_w, land) => ({ whole: inked(land), mix: { beat: 1, run: 0.6, second: 0.5 } })
/** Once supper has been served the Street has its evening. */
export const street = (w, land) => {
  const after = w.on(land, 'supper') ? 1 : 0.35
  return { whole: Math.max(after, inked(land)), mix: { second: after, run: after, beat: 0.4 } }
}
