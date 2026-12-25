import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { coinsArt } from '../scene/coins.js'
import { regions, totalCoins } from '../trails/atlas.js'
import { action } from '../game/index.js'
import { roomName } from '../interiors/visit.js'
import { chamber, hollow } from '../trails/regions/lantern-hollow.js'
import { chart } from '../page/chart.js'
import { location, map, stats } from './layers.mjs'

const ink = '#10152e',
  paper = '#fff3d6',
  peach = '#ffcc87',
  ice = '#acdfff'

function place(g) {
  if (g.duration > 0) return g.notice
  if (g.away) return g.away.zone.name
  if (g.room) return roomName(g.room)
  if (g.trail === hollow) return chamber(g.hero)?.name ?? hollow
  return g.trail || regions[g.region].name
}

function text(ctx, value, x, y, color = paper, centered = false, large = false) {
  ctx.textAlign = centered ? 'center' : 'left'
  ctx.textBaseline = 'top'
  ctx.font = large ? '16px Retro' : '8px Retro'
  ctx.fillStyle = ink
  ctx.fillText(value, x, y + (large ? 2 : 1))
  ctx.fillStyle = color
  ctx.fillText(value, x, y)
}

function key(ctx, x, y, label) {
  const d = pixels(ctx)
  const w = label.length * 6 + 9
  d('#10152ecf', x, y, w, 15)
  d('#8692b6', x + 1, y, w - 2)
  d('#606984', x + 1, y + 14, w - 2)
  d('#8692b6', x, y + 1, 1, 13)
  d('#606984', x + w - 1, y + 1, 1, 13)
  text(ctx, label, x + 5, y + 4)
}

function clock(ctx, x, y, night) {
  const d = pixels(ctx)
  if (night) {
    d(ice, x + 3, y, 5, 2)
    d(ice, x + 1, y + 2, 4, 2)
    d(ice, x, y + 4, 4, 4)
    d(ice, x + 1, y + 8, 5, 2)
    d(ice, x + 3, y + 10, 7, 2)
    d(ice, x + 6, y + 9, 5, 2)
    d(ice, x + 10, y + 7, 2, 2)
    d(paper, x + 8, y + 4, 3)
    d(paper, x + 9, y + 3, 1, 3)
  } else {
    d(peach, x + 3, y + 4, 7, 5)
    d(peach, x + 4, y + 3, 5, 7)
    d(paper, x + 4, y + 4, 3)
    for (const i of [0, 11]) {
      d(peach, x + 6, y + i, 1, 2)
      d(peach, x + i, y + 6, 2, 1)
    }
    for (const i of [1, 10]) for (const j of [1, 10]) d(peach, x + i, y + j, 2, 2)
  }
}

// Rebuild glyphs only when the displayed location, minute or score changes.
const strip = canvas(569, 26)
const hints = canvas(569, 19)
let previous, previousHint
export function hud(ctx, g) {
  const zone = g.world.zones[g.region]
  const minutes = Math.floor(zone.hour * 60)
  const night = zone.night > 0.5
  const title = place(g)
  const signature = [g.coins.size, title, g.duration > 0, minutes, night].join('/')
  if (signature !== previous) {
    previous = signature
    const header = strip.getContext('2d')
    const accent = night ? ice : peach
    header.clearRect(0, 0, strip.width, strip.height)
    const d = pixels(header)
    d('#10152e59', 0, 0, strip.width, 22)
    d('#10152e35', 0, 22, strip.width, 2)
    d('#10152e1a', 0, 24, strip.width, 2)
    const digits = (n) => String(n).padStart(2, '0')
    const time = digits(Math.floor(minutes / 60)) + ':' + digits(minutes % 60)
    text(header, 'HERM', 17, 12)
    text(header, 'RETRO', 41, 12, accent)
    text(header, title, 284, 12, g.duration > 0 ? accent : paper, true)
    header.drawImage(coinsArt[0], 438, 8, 10, 14)
    text(header, g.coins.size + '/' + totalCoins, 453, 12)
    clock(header, 506, 9, night)
    text(header, time, 523, 12)
  }
  ctx.drawImage(strip, 0, 0)
  const prompt = action(g)
  if (!prompt && g.started) return
  const hint = [g.started, prompt].join('/')
  if (hint !== previousHint) {
    previousHint = hint
    const row = hints.getContext('2d')
    row.clearRect(0, 0, hints.width, hints.height)
    if (!g.started) {
      key(row, 17, 2, 'A')
      key(row, 36, 2, 'D')
      key(row, 489, 2, 'S')
      key(row, 508, 2, 'SPACE')
    }
    if (prompt) {
      const width = prompt.length * 6 + 26
      const x = 284 - width / 2
      pixels(row)('#10152ed9', x, 0, width, 19)
      key(row, x + 2, 2, 'E')
      text(row, prompt, x + 21, 6)
    }
  }
  ctx.drawImage(hints, 0, 286)
}

function choice(ctx, value, x, y, selected) {
  const d = pixels(ctx)
  d(selected ? peach : '#515880', x - 43, y - 5, 87, 18)
  d(selected ? '#382942' : '#171e3d', x - 42, y - 4, 85, 16)
  if (selected) {
    for (let j = 0; j < 4; j++) d(peach, x - 35 + j, y + j, 1, 7 - 2 * j)
  }
  text(ctx, value, x + 2, y, selected ? peach : paper, true)
}

// Only the celebration keeps animating behind the journal.
let overlay
export function journal(ctx, g, panel, selected, dirty) {
  if (panel !== 'won') return drawJournal(ctx, g, panel, selected)
  overlay ??= canvas(569, 320)
  if (dirty) {
    const layer = overlay.getContext('2d')
    layer.clearRect(0, 0, overlay.width, overlay.height)
    drawJournal(layer, g, panel, selected)
  }
  ctx.drawImage(overlay, 0, 0)
}

function drawJournal(ctx, g, panel, selected) {
  const d = pixels(ctx)
  const confirm = panel === 'confirm'
  const won = panel === 'won'
  const title = confirm
    ? 'Reset adventure?'
    : won
      ? g.secret
        ? 'All stars found!'
        : 'Level found!'
      : panel === 'map'
        ? 'World map'
        : 'Paused'
  const top = won || confirm ? 101 : 14
  const bottom = 320 - top
  const left = won || confirm ? 97 : 18
  const width = 569 - 2 * left
  d('#080c1ea8', 0, 0, 569, 320)
  d(ink, left - 2, top - 2, width + 4, bottom - top + 6)
  d('#b8755e', left, top, width, bottom - top)
  d('#202744', left + 1, top + 1, width - 2, bottom - top - 2)
  d('#121933', left + 4, top + 4, width - 8, bottom - top - 8)
  for (const x of [left + 2, left + width - 3]) {
    for (const y of [top + 2, bottom - 3]) {
      d(peach, x - 2, y, 5)
      d(peach, x, y - 2, 1, 5)
      d(paper, x, y)
    }
  }
  text(ctx, title, 284, top + 13, peach, true, true)
  chart(g)
  text(ctx, location.textContent, 284, top + 34, paper, true)
  if (!confirm && !won) ctx.drawImage(map, 32, top + 49)
  text(ctx, stats.textContent, 284, bottom - 43, ice, true)
  choice(ctx, confirm ? 'Cancel' : 'Continue', 234, bottom - 24, selected === 0)
  choice(ctx, confirm ? 'Reset' : 'New game', 334, bottom - 24, selected === 1)
}
