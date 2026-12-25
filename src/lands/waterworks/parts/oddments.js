import { ink } from '../../../art/brush.js'

// What goes by in the tubes, each hardly larger than a fingernail and drawn round its middle. `way` is where it
// is going, 1 or -1.
const duck = ({ d }, x, y, way) => {
  d(ink, x - 6, y - 2, 12, 6)
  d('#e8b95c', x - 5, y - 1, 10, 4)
  d('#b98248', x - 4, y + 2, 8, 1)
  d(ink, x + way * 3 - 3, y - 6, 7, 6)
  d('#ffdc87', x + way * 3 - 2, y - 5, 5, 5)
  d('#c5653f', x + way * 6 - 1, y - 3, 3, 2)
  d(ink, x + way * 4, y - 4, 1, 1)
}
const sock = ({ d }, x, y, way) => {
  d(ink, x - 6, y - 4, 13, 8)
  for (let n = 0; n < 11; n++)
    d(n % 4 < 2 ? '#b3545c' : '#e8d3a4', x - 5 + n, y - 3, 1, n > 6 === way > 0 ? 6 : 4)
}
const letter = ({ d }, x, y) => {
  d(ink, x - 6, y - 4, 13, 9)
  d('#dfe3d0', x - 5, y - 3, 11, 7)
  for (let n = 0; n < 5; n++) {
    d('#8fa3a8', x - 5 + n, y - 3 + n)
    d('#8fa3a8', x + 5 - n, y - 3 + n)
  }
  d('#a45658', x - 1, y, 3, 2)
}
const fish = ({ d }, x, y, way) => {
  d('#0d2233', x - 7, y - 3, 14, 7)
  d('#c57351', x - 4, y - 2, 8, 5)
  d('#e79a7c', x - 3, y - 2, 6, 1)
  d('#c57351', x - way * 6 - 1, y - 3, 3, 7)
  d('#fff3bb', x + way * 3, y - 1, 1, 1)
}
const boot = ({ d }, x, y, way) => {
  d(ink, x - 4, y - 5, 7, 10)
  d(ink, x - 5 + (way > 0 ? 1 : -3), y, 11, 5)
  d('#4f8a68', x - 3, y - 4, 5, 8)
  d('#4f8a68', x - 4 + (way > 0 ? 1 : -3), y + 1, 9, 3)
  d('#8fc09a', x - 3, y - 4, 5, 1)
}
const bubbles = ({ d, disk }, x, y, way) => {
  for (const [u, v, r] of [[0, 0, 3], [-7, 2, 1], [-11, -1, 2]]) disk('#4f8499', x + u * way, y + v, r) // prettier-ignore
  disk('#16384c', x, y, 2)
  d('#a5f3ee', x - 1, y - 2, 2, 1)
}
const spoon = ({ d, disk }, x, y, way) => {
  d(ink, x - 7, y - 1, 13, 4)
  disk(ink, x + way * 5, y, 4)
  d('#9db4b8', x - 6, y, 12, 1)
  disk('#c9d9cc', x + way * 5, y, 2)
}
export const oddments = [duck, bubbles, sock, letter, fish, spoon, boot, bubbles]
