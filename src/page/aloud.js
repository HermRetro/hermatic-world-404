// What is said, what stands beside her and what she reads, for whoever does not see the picture. Everything
// is told once, when it begins: a line that goes on in pieces is one line. A murmur is not meant for her.
const again = 20

export function aloud(node) {
  let told = new WeakSet()
  let leaf = null
  let last = { text: '', at: 0 }

  const newest = (w) => {
    if (w.paper) return w.paper.leaves[w.paper.leaf]
    leaf = null
    if (w.line && !w.line.murmur) return w.line
    return w.beside && w.beside.until > w.time ? w.beside : null
  }

  return {
    /** Looks once whether there is something new. `spoken` is the one of the kit. */
    tell(w, spoken) {
      const what = newest(w)
      if (!what || what === leaf || told.has(what)) return
      // A leaf she turns back to is read again, a line is not.
      if (w.paper) leaf = what
      else told.add(what)
      const text = spoken(w)
      // She walks to and fro before the same sign.
      if (what === w.beside && text === last.text && Math.abs(w.time - last.at) < again) return
      last = { text, at: w.time }
      node.textContent = text
    },
    /** Another game begins. */
    hush() {
      told = new WeakSet()
      leaf = null
      last = { text: '', at: 0 }
      node.textContent = ''
    },
  }
}
