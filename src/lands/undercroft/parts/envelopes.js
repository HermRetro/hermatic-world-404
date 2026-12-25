// What a letter has picked up on its way, on the front, before anybody has carried it: a cup, honey, a candle.
// The sheet is 96 high and its lower right corner lies at `far`, `low`, however wide it is; only what ran in the
// wet keeps to the left.
const [low, far] = [82, 186]

const marks = {
  // A wet ring, and rust from whatever stood in it.
  toma(pen) {
    pen.use('#b9785a')
    for (const r of [15, 16]) pen.arc(142, 62, r, 20, 330)
    pen.use('#8fa9b0')
    pen.arc(143, 63, 18, 60, 150)
    for (const [x, y] of [[121, 70], [160, 45], [163, 74]]) pen.dot(x, y, 2) // prettier-ignore
  },
  // Three small caps, with a word crossed out under them.
  fen(pen) {
    for (const [x, y, r] of [
      [128, 66, 7],
      [146, 70, 5],
      [160, 67, 6],
    ]) {
      // prettier-ignore
      pen.use('#a45658').arc(x, y, r, 180, 360).line(x - r, y, x + r, y)
      pen
        .use('ink')
        .line(x - 1, y, x - 1, 76)
        .line(x + 1, y, x + 1, 76)
    }
  },
  una(pen) {
    // Coal, the print of a thumb.
    pen.use('#8c7a80')
    for (const r of [2, 5, 8, 11]) pen.arc(154, 60, r, 200 - r * 6, 500 - r * 9)
  },
  // Oil, and a thumb that tried to wipe it away.
  mott(pen) {
    pen.use('#c9a86a').disk(150, 62, 9, 7).disk(163, 72, 4, 3)
    pen.use('#a07b4c').disk(148, 61, 5, 4)
    for (const y of [56, 59, 62, 65, 68]) pen.line(124 + (y % 4), y, 138, y - 1)
  },
  // Every line of it has run.
  ren(pen) {
    pen.use('#a8bfc2')
    for (let y = 40; y < low; y += 3) pen.line(-9 + ((y * 7) % 5), y, 10 + ((y * 13) % 17), y)
    for (const [x, y] of [[36, 66], [48, 74], [22, 80], [120, 78]]) pen.dot(x, y, 2) // prettier-ignore
  },
  // The flap is stuck down with honey, and somebody small has been at it.
  hob(pen) {
    for (let n = 0; n < 15; n++)
      pen.use(n < 4 ? '#fbe3a0' : '#e8b04a').line(far - 34 + n * 2, low - n, far, low - n)
    pen.use('ink')
    for (const [x, y] of [[128, 74], [134, 70], [141, 72], [146, 67]]) pen.dot(x, y) // prettier-ignore
  },
  osa(pen) {
    pen.use('#7f9a6a')
    for (const x of [140, 148, 157]) pen.line(x, 78, x + 4, 46)
    pen.use('#8a5236')
    for (const x of [140, 148, 157]) for (const u of [0, 1, 2]) pen.line(x + 3 + u, 44, x + 2 + u, 56)
  },
  // One corner has been in a flame.
  ash(pen) {
    for (let n = 0; n < 20; n++) {
      const reach = 20 - n + ((n * 5) % 4)
      pen.use('#3a2a35').line(far - reach, low - n, far, low - n)
      pen.use('#a86a4a').line(far - reach - 4, low - n, far - reach, low - n)
    }
  },
}

/** The mark on the envelope for `who`, as the drawing of a paper. The address stands below it. */
export const front = (who) => ({
  tall: 24,
  art(pen, width) {
    // Where it came from, it does not say.
    pen.use('faint')
    for (const y of [2, 8]) pen.line(0, y, 58, y)
    if (who !== 'ren') pen.from(width - 174)
    marks[who]?.(pen)
  },
})
