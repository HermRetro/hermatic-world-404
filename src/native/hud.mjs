import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { coinsArt } from '../scene/coins.js'
import { regions, totalCoins } from '../trails/atlas.js'
import { action } from '../game/index.js'
import { noticeOf } from '../game/progress.js'
import { roomName } from '../interiors/visit.js'
import { landNamed } from '../lands/places.js'
import { chamber, hollow } from '../trails/regions/lantern-hollow.js'
import { ice, key, paper, peach, text } from './ink.mjs'

// Where nothing has to be said.
function place(g) {
  if (g.away) return g.away.zone.name
  if (g.room) return roomName(g.room)
  if (g.trail === hollow) return chamber(g.hero)?.name ?? hollow
  return landNamed(g.land)?.name ?? (g.trail || regions[g.region].name)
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
  const notice = noticeOf(g)
  const title = notice || place(g)
  const picked = g.world.ticks < g.coinUntil
  const signature = [picked, g.coins.size, title, !!notice, minutes, night].join('/')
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
    text(header, title, 284, 12, notice ? accent : paper, true)
    if (picked) {
      header.drawImage(coinsArt[0], 438, 8, 10, 14)
      text(header, g.coins.size + '/' + totalCoins, 453, 12)
    }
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
