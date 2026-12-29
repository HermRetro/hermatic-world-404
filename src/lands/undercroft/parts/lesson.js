import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { rope } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { broken, measure, write } from '../../kit/text/write.js'
import { brass, ink, iron, wood } from '../furniture/piece.js'

const R = Math.round
const chalk = '#e4edf0'
const dusty = '#8e9db4'
const slates = [
  ['#303c55', '#3b4965', '#232c42'],
  ['#28334b', '#33405b', '#1d2539'],
]
// Every line is cut across after this many of its rows, and each half lies on a slat as high as this.
const [cut, slat] = [5, 8]
const notch = 4
const most = 3
const [wide, inner] = [148, 124]
const border = 5

// A small house beside the shortest line, for whoever does not care for letters.
const house = [
  '....##.......',
  '..##..##.....',
  '##......##...',
  '.#......#..#.',
  '.#..##..#.###',
  '.#..##..#..#.',
  '.#..##..#..#.',
  '.########..#.',
]
const lineOf = (text) => {
  const image = canvas(inner, 11)
  const b = brush(image.getContext('2d'))
  const picture = measure(text, 'bold') < 80
  write(b, text, picture ? 4 : inner >> 1, 0, { font: 'bold', color: chalk, align: picture ? 'left' : 'center' }) // prettier-ignore
  if (picture)
    for (const [y, row] of house.entries())
      for (let x = 0; x < row.length; x++) if (row[x] === '#') b.d(chalk, inner - 26 + x, y + 1)
  return image
}

const board = {
  layer: -2,
  start(it, w) {
    const joined = w.kept(it)
    // In notches how far the upper halves are aside, and which of the two hangs on top.
    it.aside = joined ? 0 : 2
    it.right = joined
    it.slid = it.aside
    it.turned = joined ? 1 : 0
    it.beside = false
  },
  step(it, w, dt) {
    const ease = w.reduced ? 99 : dt
    it.slid += Math.max(-ease * 12, Math.min(ease * 12, it.aside - it.slid))
    it.turned = Math.max(0, Math.min(1, it.turned + (it.right ? ease : -ease) * 2.6))
    if (it.right && it.turned === 1 && it.slid === 0 && done(w, it)) {
      w.noise('chalk', it.x, it.y - 50)
      w.puff({ x: it.x, y: it.y - 60, wide: 60, count: 26, vy: 10, spread: 14, gravity: 40, life: 1.2, colors: [chalk, dusty] }) // prettier-ignore
    }
    if (w.kept(it)) mention(it, w, it.text)
  },
  paint(it, b) {
    const { d, ctx } = b
    it.images ??= it.text.split('\n').map(lineOf)
    const tall = it.images.length * 2 * slat
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - it.h]
    // It came back upright on its last nail.
    const nail = top - 9
    for (const side of [-1, 1]) b.line('#a9a0bd', it.x, nail, it.x + side * 52, top, 1)
    d(ink, it.x - 3, nail - 3, 6, 6)
    d(iron[4], it.x - 2, nail - 2, 3, 3)
    d(ink, left, top, wide, it.h)
    d(wood[1], left + 1, top + 1, wide - 2, it.h - 2)
    d(wood[3], left + 1, top + 1, wide - 2)
    d(wood[2], left + 1, top + 1, 2, it.h - 2)
    d(ink, left + border - 1, top + border - 1, wide - 2 * border + 2, tall + 2)
    d('#171d2d', left + border, top + border, wide - 2 * border, tall)
    for (const [n, image] of it.images.entries()) {
      const y = top + border + n * 2 * slat
      const pass = it.turned * slat
      half(ctx, d, image, left + (wide - inner) / 2, y + pass, 1)
      half(ctx, d, image, left + (wide - inner) / 2 + it.slid * notch, y + slat - pass, 0)
    }
    // A split brass stud in the rail travels with the upper halves.
    // The point faces down only when the top is back on top.
    const peg=R(it.x + it.slid*notch)
    const seat=top+border+tall
    for (let i=-most;i<=most;i++) d(ink,it.x+i*notch-1,seat,2,2)
    d(brass[4],it.x-1,seat+1,2,2)
    d(brass[4],peg-1,seat-3,2,3)
    const v=it.right ? 1 : -1
    for(let i=0;i<3;i++) d(brass[3],left+4+i,top+21+i*v,5-2*i,1)
    // Below, one line is left as it was, so that both can be compared.
    const low = top + border + tall + 4
    d(ink, left + border - 1, low - 1, wide - 2 * border + 2, 23)
    d(slates[1][0], left + border, low, wide - 2 * border, 21)
    d(slates[1][1], left + border + 20, low + 14, 60, 4)
    write(b, broken(it.below), it.x, low + 3, { align: 'center', color: dusty })
    write(b, it.corner.toUpperCase(), left + wide - 8, low + 14, { align: 'right', color: '#64738e', font: 'small' }) // prettier-ignore
  },
}

// One half of a line on its slat: 0 the upper one, which slides, 1 the lower one.
function half(ctx, d, image, x, y, which) {
  const [face, light, dark] = slates[which]
  ;[x, y] = [R(x), R(y)]
  d(face, x, y, inner, slat)
  d(light, x, y, inner)
  d(dark, x, y + slat - 1, inner)
  if (which) return ctx.drawImage(image, 0, cut, inner, 11 - cut, x, y, inner, 11 - cut)
  for (const u of [0, inner - 3]) d(brass[2], x + u, y + 1, 3, slat - 2)
  ctx.drawImage(image, 0, 0, inner, cut, x, y + slat - cut, inner, cut)
}

/** The board of the school: `text` in lines, `below` what stays broken under it. */
export const lessonBoard = ({ text, ...more }) => ({
  kind: board,
  text,
  w: wide,
  h: text.split('\n').length * 2 * slat + 2 * border + 26,
  free: true,
  ...more,
})

const pull = {
  layer: 1,
  touchedBy: { bobbin:true, key:true },
  reach: 10,
  start: (it) => (it.drawn = 0),
  prompt: (it, w) => (it.board && w.kept(it.board) ? null : 'Pull'),
  use(it, w) {
    const { board } = it
    it.drawn = 1
    if (it.swaps) {
      board.right = !board.right
      w.noise('slab', board.x, board.y - 50)
      return 'operate'
    }
    board.aside--
    if (board.aside < -most) {
      board.aside = most
      w.noise('spring', board.x, board.y - 50)
    } else w.noise('ratchet', board.x, board.y - 50, { pitch: 0.9 + board.aside * 0.08 })
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.board)
      Object.defineProperty(it, 'board', { value: it.land.things.find((one) => one.kind === board) })
    it.drawn = Math.max(0, it.drawn - dt * 3)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y - 26 + 7 * it.drawn)]
    const { d } = b
    // Over a wheel at the corner of the board.
    const top = it.y - it.long
    const side=it.swaps?1:-1
    if (it.board) {
      const u = R(it.board.x) + side * (wide/2-3)
      b.line(ink, x,top,u,top,4)
      b.line(iron[3], x,top,u,top,2)
    }
    rope(b, x, top, y, R(7 * it.drawn))
    d(ink, x - 5, top - 5, 11, 9)
    d(iron[2], x - 4, top - 4, 9, 7)
    d(iron[4], x - 4, top - 4, 9)
    d(ink, x, top - 1, 1, 1)
    d(ink, x - 4, y - 1, 9, 11)
    d(wood[2], x - 3, y, 7, 9)
    d(wood[4], x - 3, y, 7)
    // What it does stands on its handle: aside, or one over the other.
    if (it.swaps) {
      d(ink, x - 1, y + 2, 1, 5)
      d(ink, x + 1, y + 2, 1, 5)
      d(ink, x - 2, y + 3)
      d(ink, x + 2, y + 5)
    } else {
      d(ink, x - 2, y + 4, 5)
      d(ink, x - 1, y + 3, 1, 3)
      d(ink, x + 1, y + 3, 1, 3)
    }
  },
}

/** A cord beside the board. It moves the upper halves a notch, or with `swaps` hangs one half over the other. */
export const boardCord = ({ long = 96, ...options }) => ({ kind: pull, long, w: 12, h: 30, free: true, ...options }) // prettier-ignore
