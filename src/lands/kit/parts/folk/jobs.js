import { cream, ink, peach } from '../../../../art/brush.js'
import { dyes } from './figure.js'
import { paperOf } from './papers.js'

// Work anybody can be given by name. A job runs through eight drawings, `pace` of them a second, and says
// for each where the arms are, `near` and `far` as elbow and hand counted from the near shoulder, and what
// is in them: `prop(b)` before the body, `front(b)` before the hands. `at` turns such a place into one of
// the drawing, `ground` is how deep the floor lies under the feet of whoever sits higher or lower.
// `deep` is for what may hang below the floor. `sound` is a name and the drawing with which it is heard.
const wood = ['#98544e', '#e69468']

function stick(b, from, to, [dark, light] = wood, thick = 3) {
  b.line(ink, from[0] - 1, from[1] - 1, to[0] - 1, to[1] - 1, thick)
  b.line(dark, from[0], from[1], to[0], to[1], Math.max(1, thick - 2))
  b.line(light, from[0], from[1], to[0], to[1])
}

function cup(b, x, y) {
  b.d(ink, x - 1, y - 5, 8, 7)
  b.d(ink, x + 6, y - 3, 3, 4)
  b.d(dyes.s, x, y - 4, 6, 5)
  b.d(cream, x, y - 4, 4, 5)
  b.d('#98544e', x, y - 4, 6, 1)
}

const held = (draw, b, [x, y], n) => draw(b, x, y, n)

/** @type {Record<string, { pace: number, sound?: [string, number], does: any }>} */
export const jobs = {
  writes: {
    pace: 5,
    does: (n, at) => ({
      near: [4, 6, 9 + (n % 3), 6 + (n & 1)],
      far: [-3, 9, 5, 10],
      gaze: n === 7 ? 0 : -1,
      prop(b) {
        const [x, y] = at(6, 8)
        b.d(ink, x - 1, y - 1, 13, 5)
        b.d('#a45658', x, y + 2, 11, 1)
        b.d(cream, x, y, 11, 2)
      },
      front(b) {
        const [x, y] = at(9 + (n % 3), 6 + (n & 1))
        b.line(ink, x, y + 2, x + 3, y - 6, 3)
        b.line('#efa855', x + 1, y + 2, x + 4, y - 5)
      },
    }),
  },
  reads: {
    pace: 1,
    does: (n, at, ground, p) => ({
      near: [5, 7, 9, 5],
      far: [-1, 8, 7, 8],
      gaze: n === 7 ? 0 : -1,
      prop: (b) => held(paperOf(p?.holds), b, at(8, 4), n),
    }),
  },
  stirs: {
    pace: 5,
    does(n, at, ground) {
      const u = [0, 1, 2, 2, 1, 0, -1, -1][n]
      const v = [0, 0, 1, 2, 2, 2, 1, 0][n]
      return {
        near: [6, 5, 10 + u, 6 + v],
        far: [-10, 5, -7, 9],
        gaze: -1,
        prop(b) {
          const [x, y] = at(10 + u, 6 + v)
          stick(b, [x, y - 4], [x + 3, ground - 9])
          for (const side of [-1, 1]) b.d(ink, x - u + 3 + side * 6, ground - 4, 2, 4)
          b.d(ink, x - u - 5, ground - 12, 18, 10)
          b.d('#454a68', x - u - 4, ground - 10, 16, 7)
          b.d('#928a9c', x - u - 4, ground - 10, 3, 7)
          b.d('#efa855', x - u - 4, ground - 11, 16, 1)
        },
      }
    },
  },
  hammers: {
    pace: 6,
    sound: ['wood', 4],
    does(n, at) {
      const [u, v, lean] = [
        [8, -2, -6],
        [7, -7, -8],
        [6, -9, -8],
        [8, -4, -2],
        [11, 5, 6],
        [11, 5, 6],
        [10, 3, 4],
        [9, 0, -1],
      ][n]
      return {
        near: [5 + (n > 3 ? 1 : 0), n > 3 && n < 7 ? 3 : -1, u, v],
        far: [-1, 7, 8, 10],
        gaze: -1,
        front(b) {
          const [x, y] = at(u, v)
          stick(b, [x, y], [x + 5, y + lean])
          const [X, Y] = [x + 6, y + lean]
          b.d(ink, X - 3, Y - 4, 7, 9)
          b.d('#656985', X - 2, Y - 3, 5, 7)
          b.d('#efc49a', X - 2, Y - 3, 5, 1)
        },
      }
    },
  },
  sews: {
    pace: 5,
    does(n, at) {
      const pull = [0, 1, 3, 5, 7, 8, 5, 2][n]
      return {
        near: [6 + (pull >> 2), 4, 9 + pull, 8 - pull],
        far: [-3, 9, 4, 10],
        gaze: -1,
        prop(b) {
          const [x, y] = at(3, 9)
          b.d(ink, x - 1, y - 1, 13, 9)
          b.d('#4a9392', x, y, 11, 7)
          b.d('#99e3ca', x, y, 11, 1)
          b.d('#30546a', x + 4, y + 1, 1, 6)
          b.d(peach, x + 7, y + 3, 3, 3)
        },
        front(b) {
          const [x, y] = at(9 + pull, 8 - pull)
          const [u, v] = at(9, 11)
          b.line(cream, u, v, x + 2, y)
          b.d(ink, x + 1, y - 1, 4, 3)
          b.d(cream, x + 2, y, 3)
        },
      }
    },
  },
  sweeps: {
    pace: 5,
    sound: ['scrape', 3],
    does(n, at, ground) {
      const u = [0, 2, 5, 8, 9, 6, 3, 1][n]
      return {
        near: [5 + (u >> 2), 4, 8 + (u >> 1), 2],
        far: [-1, 9, 6 + (u >> 1), 9],
        gaze: -1,
        prop(b) {
          const [x, y] = at(7 + (u >> 1), -5)
          const foot = x + 2 + u
          stick(b, [x, y], [foot, ground - 7])
          for (let i = 0; i < 7; i++) {
            const wide = 4 + i
            b.d(ink, foot - (wide >> 1) - 1, ground - 7 + i, wide + 2)
            b.d(i % 2 ? '#efa855' : peach, foot - (wide >> 1), ground - 7 + i, wide)
          }
        },
      }
    },
  },
  // Hand over hand on a rope that comes from above and lies in a heap below.
  ropes: {
    pace: 4,
    sound: ['rope', 2],
    does(n, at, ground) {
      const pull = [0, 2, 4, 6, 6, 4, 2, 0][n]
      return {
        near: [7, 0, 10, pull - 5],
        far: [2, 5, 10, 9 - pull],
        gaze: 1,
        prop(b) {
          const [x, y] = at(10, 0)
          b.d(ink, x - 1, y - 44, 3, ground - y + 44)
          b.d('#d48a59', x, y - 44, 1, ground - y + 44)
          for (let v = (n * 2) % 4; v < 60; v += 4) b.d(peach, x, y - 44 + v)
          for (const [dx, dy, wide] of [
            [-7, -3, 15],
            [-5, -6, 12],
          ]) {
            b.d(ink, x + dx, ground + dy, wide, 3)
            b.d('#d48a59', x + dx + 1, ground + dy, wide - 2, 2)
          }
        },
      }
    },
  },
  // A small lute, its peg turned by hairs, and an ear close to it.
  tunes: {
    pace: 3,
    sound: ['twang', 6],
    does(n, at) {
      const turn = [0, 0, 1, 1, 0, 0, 2, 2][n]
      return {
        near: n > 5 ? [5, 7, 3, 9] : [8, -1, 13, -5 + turn],
        far: [-3, 8, -1, 9],
        gaze: -1,
        prop(b) {
          const [x, y] = at(1, 10)
          stick(b, [x + 3, y - 3], [x + 14, y - 14], ['#603449', '#bf7161'], 5)
          b.disk(ink, x, y, 7, 6)
          b.disk('#98544e', x, y, 6, 5)
          b.disk('#e69468', x - 1, y - 1, 4, 3)
          b.disk(ink, x + 1, y - 1, 1)
          b.line(cream, x - 2, y + 1, x + 13, y - 14)
          b.d(ink, x + 12, y - 17, 5, 3)
          b.d(peach, x + 13, y - 16, 3)
        },
      }
    },
  },
  fishes: {
    pace: 2,
    does(n, at, ground) {
      const dip = [0, 0, 1, 0, 0, 0, 2, 0][n]
      return {
        near: [5, 6, 10, 5],
        far: [-2, 8, 6, 9],
        gaze: -1,
        deep: true,
        prop(b) {
          const [x, y] = at(6, 8)
          const [X, Y] = [x + 30, y - 18 + dip]
          stick(b, [x, y], [X, Y], ['#98544e', peach])
          for (let v = Y; v < ground + 14; v++) if (v % 2) b.d(dyes.s, X, v)
          b.d(ink, X - 2, ground + 11 + dip, 5, 5)
          b.d('#d9655a', X - 1, ground + 12 + dip, 3, 2)
          b.d(cream, X - 1, ground + 14 + dip, 3, 1)
        },
      }
    },
  },
  drinks: {
    pace: 2,
    sound: ['sip', 4],
    does(n, at) {
      const up = n > 3 && n < 6
      const [u, v] = up ? [7, -4] : [8, 5]
      return {
        near: [6, up ? 1 : 7, u, v],
        far: [-10, 6, -8, 9],
        gaze: up ? 0 : undefined,
        prop: (b) => cup(b, ...at(u - 1, v)),
        front(b) {
          const [x, y] = at(u + 2, v - 7)
          if (!up) for (const i of [0, 1, 2]) b.d(dyes.s, x + ((n + i) % 2), y - i * 2)
        },
      }
    },
  },
  // Round and round with a cloth, a breath on it, and round again.
  polishes: {
    pace: 5,
    does(n, at) {
      const [u, v] = [
        [12, 2],
        [14, 0],
        [15, 2],
        [14, 5],
        [12, 6],
        [11, 4],
        [9, 5],
        [9, 5],
      ][n]
      return {
        near: [7, 3, u, v],
        far: [-10, 5, -8, 9],
        gaze: n > 5 ? 0 : -1,
        front(b) {
          const [x, y] = at(u, v)
          b.d(ink, x, y - 4, 6, 9)
          b.d(cream, x + 1, y - 3, 4, 7)
          b.d(dyes.s, x + 3, y - 1, 2, 5)
        },
      }
    },
  },
  waters: {
    pace: 3,
    does(n, at) {
      const tip = n > 1 && n < 7
      return {
        deep: true,
        near: [6, 4, 10, tip ? 2 : 6],
        far: [-10, 6, -8, 9],
        gaze: -1,
        prop(b) {
          const [x, y] = at(11, tip ? 3 : 8)
          b.d(ink, x - 1, y - 2, 11, 9)
          b.d('#4a9392', x, y - 1, 9, 7)
          b.d('#99e3ca', x, y - 1, 9, 1)
          b.line(ink, x + 8, y + 3, x + 14, y - (tip ? 1 : 4), 3)
          b.line('#4a9392', x + 9, y + 3, x + 14, y - (tip ? 0 : 3))
          if (tip) for (let i = 0; i < 4; i++) b.d('#99e3ca', x + 16 + (i >> 1), y + 1 + i * 4 + (n % 3))
        },
      }
    },
  },
  knits: {
    pace: 4,
    does(n, at) {
      const u = [0, 1, 2, 1][n % 4]
      return {
        near: [5, 7, 8, 6 + (u >> 1)],
        far: [-2, 9, 3, 8 - (u >> 1)],
        gaze: -1,
        prop(b) {
          const [x, y] = at(5, 7)
          b.d(ink, x - 2, y + 1, 9, 13)
          for (let i = 0; i < 11; i++) b.d(i % 4 < 2 ? '#ba4e5d' : '#ff9467', x - 1, y + 2 + i, 7)
          b.line(ink, x + 4, y + 1, x + 12, y - 9 + u, 3)
          b.line(cream, x + 5, y + 1, x + 13, y - 9 + u)
          b.line(ink, x + 1, y + 1, x - 7, y - 9 - u, 3)
          b.line(cream, x + 1, y + 1, x - 6, y - 9 - u)
        },
      }
    },
  },
  // An envelope is turned round, opened along the top, and what is in it taken out.
  opens: {
    pace: 4,
    does: (n, at) => ({
      near: [6, 5, n % 2 ? 12 : 10, 2],
      far: [-1, 8, 7, 6],
      gaze: -1,
      prop: (b) => held(paperOf('envelope'), b, at(9, 4), n),
    }),
  },
}
