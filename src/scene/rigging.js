import { ink, peach, rose, plum } from '../art/brush.js'

export function vine(dot, x, top, end) {
  const moss = '#32706a'
  let y = top - 2
  for (let i = 0; y < end; i++) {
    const stem = x + Math.round(2 * Math.sin(i * 0.8))
    const h = Math.min(17 + Math.round(4 * Math.sin(i * 2)), end - y)
    const tip = y + h === end
    dot('#14253c', stem - (tip ? 1 : 2), y, tip ? 2 : 4, h)
    dot(moss, stem - 1, y, tip ? 1 : 2, h)
    dot('#92d589', stem - 1, y, 1, Math.min(8, h))
    if (h < 8) break
    const side = i % 2 ? 1 : -1
    const reach = y > end - 44 ? 2 : i % 3 ? 4 : 6
    const leaf = stem + side * reach
    dot('#204450', leaf - reach, y + 2, 2 * reach, 4)
    dot('#71bb84', leaf - reach + 1, y + 1, 2 * reach - 1, 3)
    dot('#b4f493', leaf - 1, y, 3, 2)
    dot(moss, leaf + side * (reach - 2) - 1, y + 4, 2, 3)
    y += h
  }
}

function rope(dot, x, top, end) {
  dot('#452b3e', x - 2, top, 4, end - top)
  dot('#d48a59', x - 1, top, 2, end - top)
  for (let y = end - 10; y > top + 6; y -= 21) {
    dot(ink, x - 3, y, 6, 5)
    dot(rose, x - 2, y + 1, 4, 3)
    dot(peach, x - 2, y + 1, 3)
    dot(peach, x - 1, y + 5, 1, 4)
  }
  dot(ink, x - 5, top - 3, 10, 7)
  dot(plum, x - 4, top - 2, 8, 4)
  dot(peach, x - 2, top - 2, 4, 2)
  dot(rose, x - 3, top + 3, 6, 2)
}

function lift(dot, x, top, deck, weight) {
  // The cable takes up exactly as much on one side as it pays out on the other.
  const hub = top - 12
  for (const dx of [0, 16]) {
    const h = (dx ? weight : deck) - hub
    dot(ink, x + dx - 1, hub, 3, h)
    dot('#aaa2b5', x + dx, hub, 1, h)
  }
  dot(ink, x + 4, hub, 9, 15)
  dot(plum, x + 5, hub, 6, 13)
  for (let j = -8; j <= 8; j++) {
    const w = Math.round(Math.sqrt(64 - j * j))
    dot(ink, x + 8 - w, hub + j, 2 * w + 1)
    if (w > 2) dot(rose, x + 10 - w, hub + j, 2 * w - 3)
  }
  dot(plum, x + 5, hub - 3, 7, 7)
  dot(peach, x + 7, hub - 1, 3, 3)
  dot(ink, x + 13, weight, 7, 10)
  dot('#605878', x + 14, weight + 1, 5, 7)
  dot(peach, x + 14, weight + 3, 5)
  dot(ink, x - 11, deck, 23, 7)
  dot(rose, x - 10, deck + 1, 21, 4)
  dot(peach, x - 10, deck + 1, 21)
  for (const dx of [-8, 8]) {
    dot(plum, x + dx - 2, deck, 5, 7)
    dot(peach, x + dx - 1, deck + 2, 2, 2)
  }
}

export function rigging(dot, x, y, depth, kind, travel = 0) {
  const top = y - depth
  if (kind === 'vine') vine(dot, x, top, y - 5)
  if (kind === 'rope') rope(dot, x, top, y - 5)
  if (kind === 'lift') lift(dot, x, top, y - travel, top - 10 + travel)
}
