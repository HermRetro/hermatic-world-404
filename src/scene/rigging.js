import { grip, ropeEnd } from '../art/joinery.js'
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
  ropeEnd(dot, x, end)
  for (let y = end - 29; y > top + 6; y -= 21) grip(dot, x, y)
  dot(ink, x - 5, top - 3, 10, 7)
  dot(plum, x - 4, top - 2, 8, 4)
  dot(peach, x - 2, top - 2, 4, 2)
  dot(rose, x - 3, top + 3, 6, 2)
}

function lift(dot, x, top, deck, weight, snow) {
  const face = snow ? '#547397' : '#a15450'
  const edge = snow ? '#b3e3ed' : peach
  const hub = top - 85
  // A mast bolted to the upper station carries the head sheave.
  dot(ink, x + 11, hub, 9, top - hub)
  dot(plum, x + 12, hub, 7, top - hub)
  dot(face, x + 12, hub, 2, top - hub)
  for (const v of [hub + 17, top - 9]) {
    dot(ink, x + 9, v, 13, 6)
    dot(face, x + 10, v + 1, 11, 3)
    dot(edge, x + 13, v + 2, 2)
  }
  // Both lengths of cable change by exactly the same amount.
  for (const dx of [0, 30]) {
    const h = (dx ? weight : deck - 54) - hub
    dot(ink, x + dx - 1, hub, 3, h)
    dot('#aaa2b5', x + dx, hub, 1, h)
  }
  for (let j = -15; j <= 15; j++) {
    const w = Math.round(Math.sqrt(225 - j * j))
    dot(ink, x + 15 - w, hub + j, 2 * w + 1)
    if (w > 2) dot(face, x + 17 - w, hub + j, 2 * w - 3)
    if (w > 4) dot(plum, x + 19 - w, hub + j, 2 * w - 7)
  }
  for (let n = 0; n < 6; n++) {
    const a = (n * Math.PI) / 3 - deck / 15
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    for (let i = 4; i <= 12; i++)
      dot(face, x + 14 + Math.round(i * dx), hub - 1 + Math.round(i * dy), 2, 2)
  }
  dot(ink, x + 11, hub - 4, 9, 9)
  dot(edge, x + 13, hub - 2, 5, 5)
  dot(ink, x + 26, weight, 9, 18)
  dot('#605878', x + 27, weight + 1, 7, 16)
  for (const dy of [3, 12]) dot(edge, x + 27, weight + dy, 7, 2)

  // The carriage is open on both sides. She stands on the bright lip.
  for (const side of [-1, 1]) {
    const u = side * 17 + x
    dot(ink, u - 2, deck - 47, 5, 48)
    dot(face, u - 1, deck - 45, 3, 44)
    dot(edge, u - 1, deck - 45, 1, 44)
    for (let i = 0; i < 12; i++) {
      dot(ink, u - side * i - 1, deck - 35 - i, 3, 5)
      dot(face, u - side * i, deck - 34 - i, 1, 3)
    }
  }
  for (const v of [deck - 49, deck]) {
    dot(ink, x - 22, v, 45, 8)
    dot(face, x - 21, v + 1, 43, 5)
    dot(edge, x - 21, v + 1, 43)
    for (const dx of [-17, 17]) {
      dot(plum, x + dx - 2, v, 5, 8)
      dot(edge, x + dx - 1, v + 2, 2, 2)
    }
  }
  if (snow) dot('#edfaff', x - 20, deck - 51, 41, 2)
  dot(ink, x - 6, deck - 56, 13, 10)
  dot(rose, x - 5, deck - 55, 11, 8)
  dot('#ffb555', x - 4, deck - 54, 9, 6)
  dot('#fff3bb', x - 2, deck - 54, 5, 6)
}

export function rigging(dot, x, y, depth, kind, travel = 0, snow = false) {
  const top = y - depth
  if (kind === 'vine') vine(dot, x, top, y - 5)
  if (kind === 'rope') rope(dot, x, top, y - 5)
  if (kind === 'lift') lift(dot, x, top, y - travel, top - 22 + travel, snow)
}
