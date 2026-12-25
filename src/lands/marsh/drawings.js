// What is drawn beside the papers of texts.js, by the same names.
export default {
  // An exact drawing of the damage.
  birdBox: {
    tall: 74,
    art(pen, width) {
      const x = Math.round(width / 2)
      const [left, right, shore] = [x - 52, x + 52, 50]
      pen.use('#eebf86').fill([left, 3, right, 3, right, shore, left, shore])
      pen.use('#e59a5c').fill([left, 30, right, 30, right, shore, left, shore])
      pen.use('#d9694a').disk(x, shore - 10, 12, 12)
      pen.use('#8f86a0').fill([left, shore, right, shore, right, 72, left, 72])
      pen.use('#d9694a')
      for (const [v, half] of [
        [53, 11],
        [56, 8],
        [60, 9],
        [64, 4],
      ])
        pen.line(x - half, v, x + half, v)
      pen.use('ink').line(left, shore, right, shore)
      for (const [u, h] of [
        [-46, 9],
        [-43, 13],
        [-39, 8],
        [42, 12],
        [46, 8],
      ])
        pen.line(x + u, shore, x + u, shore - h)
      // His nest, and what hangs out of it.
      for (let i = 0; i < 13; i++)
        pen.line(x - 34 + i * 5, 3 + (i % 3), x - 26 + i * 5, 9 - ((i * 2) % 5))
      pen.fill([x - 32, 2, x + 33, 2, x + 24, 8, x - 23, 8])
      for (const side of [-1, 1]) {
        const u = x + side * 19
        pen.fill([u, 8, u + 2, 8, u + 2, 64, u, 64]).disk(u + 1, 34, 2, 3)
        pen.path([u - 7, 68, u, 63, u, 69]).path([u + 1, 63, u + 8, 68])
      }
      pen.box(left, 2, right - left, 70)
    },
  },
  // Paper over the button, pencil over the paper.
  receipt: {
    look: 'torn',
    tall: 58,
    art(pen, width) {
      const x = Math.round(width / 2)
      const holes = [
        [-5, -5],
        [5, -5],
        [-5, 5],
        [5, 5],
      ]
      pen.glue(x, 29, (b) => {
        for (let v = -28; v <= 28; v++)
          for (let u = -42; u <= 42; u++) {
            const far = Math.hypot(u, v)
            const reach = 38 + ((Math.floor((u + v + 90) / 4) * 7) % 9) - Math.abs(v) * 0.35
            const stripe = (u + v + 200) % 4
            const hole = Math.min(...holes.map(([a, c]) => Math.hypot(u - a, v - c)))
            // How hard the pencil finds something underneath.
            let hard = 1
            if (far < 24.5) hard = far > 20 ? 4 : far > 17.5 ? 0 : 2
            if (hole < 4.2) hard = hole < 2.7 ? 0 : 4
            if (hard < 2 && Math.abs(u) > reach) continue
            if (stripe < hard) b.d(hard > 3 ? '#573f4c' : hard > 1 ? '#8a6a5f' : '#a98468', u, v)
          }
      })
    },
  },
}
