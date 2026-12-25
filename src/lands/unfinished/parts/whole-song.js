import { smooth } from '../../kit/behind/marks.js'
import { phrases } from '../../sound/phrases.js'

// Her headphones slip when she sits, and with them the music, which has holes here anyway. So the country plays the song
// of the old trails itself, slowly and with every note in its place: a harp far off, over one long chord after the other.
const eighth = 0.44
const long = 16
const notes = phrases.map((one) => one.notes)

/** One step of it. `loud` is 0 to 1, `{ x, y }` where it comes from. `song.at` counts eighths and is kept by whoever asks. */
export function playSong(song, w, dt, loud, { x, y }) {
  if (!loud) {
    song.at = 0
    return
  }
  // Let the chord come up first. Start on the first pluck when it can be heard.
  const before = song.at ? Math.floor(song.at) : -1
  if (song.at || loud > 0.2) song.at += dt / eighth
  const now = Math.floor(song.at)
  if (song.at && now > before) {
    const degree = notes[Math.floor(now / long) % notes.length][now % long]
    // Every note comes from a place of its own, low ones from the left.
    if (degree !== undefined && loud > 0.2)
      w.noise('pluck', x + 100 * (degree - 1), y, { note: degree, volume: 0.75 * loud, range: 1400 })
  }
  // A chord for each phrase; it goes over into the next in the last two eighths.
  const phrase = Math.floor(song.at / long)
  const over = smooth((song.at - phrase * long - (long - 2)) / 2)
  w.hold('chord', { id: 'country', at: phrase + over, gain: 0.8 * loud })
}
