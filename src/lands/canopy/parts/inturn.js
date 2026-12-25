/** An answer of `many` sounds, the nth of them `after(n)` seconds after she touched it. */
export const inTurn = (many, after, say) => ({
  does: (it) => void (it.said = 0),
  lives(it, w) {
    if (!(it.said < many) || w.time < it.at + after(it.said)) return
    say(it, w, it.said)
    it.said++
  },
})
