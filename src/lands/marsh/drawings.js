// What is drawn beside the papers of texts.js, by the same names.
export default {
  // An exact drawing of the damage.
  birdBox: {
    tall: 82,
    art(pen, width) {
      const [wide, shore, foot] = [52, 52, 80]
      pen.from(width >> 1)
      pen.use('#eebf86').fill([-wide, 1, wide, 1, wide, shore, -wide, shore])
      pen.use('#e59a5c').fill([-wide, 32, wide, 32, wide, shore, -wide, shore])
      pen.use('#d9694a').disk(0, shore - 9, 11, 11)
      pen.use('#8f86a0').fill([-wide, shore, wide, shore, wide, foot, -wide, foot])
      pen.use('#d9694a')
      for (const [v, half] of [
        [55, 10],
        [58, 7],
        [62, 8],
        [66, 4],
      ])
        pen.line(-half, v, half, v)
      pen.use('ink').line(-wide, shore, wide, shore)
      for (const [u, h] of [
        [-46, 9],
        [-43, 13],
        [-39, 8],
        [42, 12],
        [46, 8],
      ])
        pen.line(u, shore, u, shore - h)
      // The underside of a heron, with every feather that hangs in the view.
      const belly = [-34, 1, -32, 6, -27, 11, -22, 10, -19, 15, -14, 13, -10, 18, -5, 15, 0, 19, 5, 15]
      belly.push(10, 18, 14, 13, 20, 16, 25, 10, 36, 13, 41, 6, 47, 5, 44, 1)
      pen.shape(belly, '#aebbc6')
      for (const [u, v] of [
        [-18, 6],
        [-6, 9],
        [6, 7],
        [18, 5],
        [30, 5],
      ])
        pen.path([u - 3, v - 2, u, v + 1, u + 3, v - 2])
      // The knees of a heron bend to the back, and three long toes point to the front.
      for (const side of [-1, 1]) {
        const u = side * 18
        pen.fill([u - 1, 13, u + 1, 13, u + 3, 36, u + 1, 36])
        pen.fill([u + 1, 36, u + 3, 36, u + 1, 73, u - 1, 73]).disk(u + 2, 36, 2, 3)
        pen.path([u, 72, u - 5, 76, u - 11, 76]).path([u, 72, u - 3, 78, u - 7, 79])
        pen.line(u, 72, u + 2, 79).line(u, 72, u + 6, 74)
      }
      pen.box(-wide, 1, wide * 2, foot - 1)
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
