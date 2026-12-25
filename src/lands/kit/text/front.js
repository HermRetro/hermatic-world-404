import { brush } from '../../../art/brush.js'
import { sayings, heard } from './speech.js'
import { reading, told } from './paper.js'

/** Speech and papers, over everything else. `ctx` is not moved with the camera here. */
export function words(ctx, w, view, t) {
  if (!w.line && !w.paper) return
  const b = brush(ctx)
  sayings(b, w, view, t)
  reading(b, w, view, t)
}

/** What is being read or said right now as plain text, for whoever does not see the picture. */
export function spoken(w) {
  if (w.paper) return told(w.paper)
  if (w.line && !w.line.murmur) return heard(w.line)
  return w.beside && w.beside.until > w.time ? w.beside.text : ''
}
