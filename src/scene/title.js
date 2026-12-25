import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'

const four = [
  '..##.##',
  '..##.##',
  '.##..##',
  '.##..##',
  '##...##',
  '#######',
  '#######',
  '.....##',
  '.....##',
]
const zero = [
  '.#####.',
  '#######',
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '#######',
  '.#####.',
]
const figures = [four, zero, four]
const r = Math.round
// One stone of the zero has never stayed where it belongs. It lies in the grass, and rolls away.
const gap = { k: 1, i: 6, j: 4 }
const isGap = (k, i, j) => k === gap.k && i === gap.i && j === gap.j
const stone = (figure, i, j, whole = false) =>
  figures[figure][j]?.[i] === '#' && (whole || !isGap(figure, i, j))

// How large one stone is and where the first figure begins.
function masonry({ W, H, phone }) {
  const tile = Math.min((W * (phone ? 0.805 : 0.474)) / 25, (H * (phone ? 0.174 : 0.244)) / 9)
  const x0 = r((W - 25 * tile) / 2),
    y0 = r(H * (phone ? 0.142 : 0.148))
  return { tile, x0, y0, depth: r(tile * 0.51) }
}

/** The place in the zero that is empty: a square of `tile` pixels. */
export function gapOf(layout) {
  const { tile, x0, y0 } = masonry(layout)
  const x = r(x0 + tile * (gap.k * 9 + gap.i))
  const y = r(y0 + tile * gap.j)
  return { x, y, w: r(x0 + tile * (gap.k * 9 + gap.i + 1)) - x, h: r(y0 + tile * (gap.j + 1)) - y }
}

/** Every stone of the three figures with the piece of the picture that belongs to it. */
export function stones(layout) {
  const { tile, x0, y0, depth } = masonry(layout)
  const list = []
  for (let k = 0; k < figures.length; k++)
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 7; i++) {
        if (!stone(k, i, j)) continue
        const left = x0 + tile * k * 9
        const x = r(left + tile * i) - (stone(k, i - 1, j) ? 0 : 2)
        const y = r(y0 + tile * j) - (stone(k, i, j - 1) ? 0 : 2)
        const right = r(left + tile * (i + 1)) + (stone(k, i + 1, j) ? 0 : 2)
        const bottom = r(y0 + tile * (j + 1)) + (stone(k, i, j + 1) ? 0 : depth + 3)
        list.push({ k, i, j, x, y, w: right - x, h: bottom - y })
      }
  return list
}

/** The great 404 over the shore, `whole` once its last stone has come home. That one is a little warmer than the rest. */
export function title(layout, whole = false) {
  const { W, H, night } = layout
  let seed = 52
  const target = canvas(W, H)
  const px = pixels(target.getContext('2d'))
  function rand() {
    return (seed = (16807 * seed) % 2147483647) / 2147483647
  }

  function vine(x, y, n) {
    for (let j = 0; j < n; j++) {
      let v = x + r(Math.sin(j * 0.37) * 1.2)
      px('#372946', v - 1, y + j, 2, 2)
      px(night ? '#638da1' : '#b45e56', v, y + j)
      if (j % 4 === 1) {
        const d = j % 8 === 1 ? -1 : 1
        px('#29233e', v + (d < 0 ? -3 : 1), y + j, 3, 3)
        px(night ? '#6a9cac' : '#ed965b', v + (d < 0 ? -2 : 1), y + j, 2, 2)
      }
    }
  }
  function grass(x, y, n) {
    const top = night ? '#b8e8ee' : '#ffce81'
    for (let i = 0; i < n; i++) {
      let j = r(x + rand() * 7 - 3),
        h = 1 + Math.floor(rand() * 4)
      px(night ? '#527694' : '#a45658', j, y - h, 1, h)
      px(top, j, y - h)
      if (h > 2) px(top, j + (rand() < 0.5 ? -1 : 1), y - h - 1)
    }
  }
  function digits() {
    const { tile, x0, y0, depth } = masonry(layout)
    const shades = night
      ? ['#efffff', '#d5f2ff', '#a5d2ee', '#77b1dc', '#6292c8', '#365385', '#1c2850']
      : ['#fff9d6', '#ffecad', '#ffdc92', '#ffbf73', '#e9995c', '#a8554c', '#522e48']
    const edge = '#1b1836'
    for (let k = 0; k < figures.length; k++) {
      const ox = x0 + tile * k * 9
      const at = (i, j) => stone(k, i, j, whole)
      for (let pass = 0; pass < 3; pass++)
        for (let j = 0; j < 9; j++)
          for (let i = 0; i < 7; i++) {
            if (!at(i, j)) {
              // The others look the same with it and without it.
              if (pass === 2 && isGap(k, i, j)) for (let n = 0; n < 2; n++) rand()
              continue
            }
            const x = r(ox + tile * i),
              y = r(y0 + tile * j),
              a = r(ox + tile * (i + 1)) - x,
              b = r(y0 + tile * (j + 1)) - y
            if (pass === 0) {
              px(edge, x - 2, y - 2, a + 4, b + depth + 5)
              continue
            }
            if (pass === 1) {
              px(shades[6], x, y, a, b + depth + 1)
              px(shades[5], x, y, a - 1, b + depth - 1)
              continue
            }
            const band = j < 3 ? 1 : j < 6 ? 2 : 3
            px(shades[4], x, y, a, b)
            px(shades[band], x, y, a - 1, b - 1)
            if (isGap(k, i, j)) px(night ? '#ffe3a6' : '#ffe08c', x, y, a - 1, b - 1)
            px(shades[band - 1], x, y, a - 1, 1)
            if (!at(i, j - 1)) {
              px(shades[0], x, y, a, 1)
              px(shades[0], x, y + 1, a - 2, 1)
            }
            if (!at(i - 1, j)) px(shades[0], x, y, 1, b - 1)
            if (!at(i, j + 1)) px(shades[5], x, y + b - 1, a)
            if (!at(i + 1, j)) px(shades[4], x + a - 1, y + 1, 1, b - 1)
            if (rand() < 0.5)
              px(shades[Math.min(4, band + 1)], x + r(a * 0.45), y + r(b * 0.45), r(tile * 0.22))
            if (rand() < 0.22) px(shades[0], x + 1, y + 1, 2)
          }
      const xd = (a) => r(ox + tile * a)
      if (k !== 1) {
        grass(xd(2.6), y0 - 2, 6)
        grass(xd(6.3), y0 - 2, 4)
        vine(xd(1.3), y0 + r(tile * 7) + depth + 2, r(tile * (k ? 1.4 : 2.1)))
        vine(xd(1.95), y0 + r(tile * 7) + depth + 2, r(tile * 0.86))
      } else {
        grass(xd(4.4), y0 - 2, 5)
        vine(xd(5.2), y0 + r(tile * 9) + depth + 1, r(tile * 0.9))
      }
    }
  }
  digits()
  return target
}
