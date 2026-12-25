// What is said, what stands beside her and what she reads, for whoever does not see the picture. Everything
// is told once, when it begins: a line that goes on in pieces is one line. A murmur is not meant for her.
const again = 20

export function aloud(node) {
  let told = new WeakSet()
  let leaf = null
  let last = { text: '', at: 0 }

  const isNew = (what) => !told.has(what) && !!told.add(what)
  function beside(w) {
    if (!w.beside || w.beside.until <= w.time || !isNew(w.beside)) return ''
    const { text } = w.beside
    // She walks to and fro before the same sign.
    if (text === last.text && Math.abs(w.time - last.at) < again) return ''
    last = { text, at: w.time }
    return text
  }

  return {
    /** Looks once whether there is something new. `spoken` is the one of the kit. */
    tell(w, spoken) {
      if (w.paper) {
        // A leaf she turns back to is read again, a line is not.
        const now = w.paper.leaves[w.paper.leaf]
        if (now !== leaf) node.textContent = spoken(w)
        leaf = now
        return
      }
      leaf = null
      const said = w.line && !w.line.murmur && isNew(w.line) ? spoken(w) : ''
      // Somebody may speak while she gets something. Neither of it hides the other.
      const text = [said, beside(w)].filter(Boolean).join(' ')
      if (text) node.textContent = text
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
