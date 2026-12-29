import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../art/brush.js'
import { reading } from '../lands/kit/text/paper.js'
import { icon, pictureOf, shelved, take } from '../lands/shelf.js'
import { equip, equipped, movePocket, owns, pockets } from '../game/inventory.js'
import { toolIcon } from '../art/tools.js'
import { fieldWords, journalWords, inventoryWords } from '../lands/words.js'
import { chart } from '../page/chart.js'
import { chartKey, wandered } from '../page/world-chart.js'
import { layoutFor } from '../scene/layout.js'
import { landPack, lands } from '../stream/rules.js'
import { ice, ink, paper, peach, text } from './ink.mjs'
import { fieldNotes } from './field-notes.mjs'
import { lenses, location, map, scene, stats } from './layers.mjs'

// The journal: the map, under it the shelf with what she can read again, and choices at the foot. Up
// and down go from row to row, left and right along one, and what is marked answers to Enter.
const rows = {
  short: { top: 101, bottom: 219, title: 114, place: 135, stats: 176, choices: 195 },
  plain: { top: 14, bottom: 306, title: 27, place: 48, map: 63, stats: 263, choices: 282 },
  // With a shelf everything moves together.
  full: { top: 6, bottom: 314, title: 15, place: 35, map: 47, shelf: 243, stats: 276, choices: 295 },
}
const left = 32
const across = 30
const fits = Math.floor(map.width / across)
const arrows = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' }
// The hand that moves the map, and the three lenses beside it.
const glyphs = [
  ['...#...', '..###..', '.#.#.#.', '#######', '.#.#.#.', '..###..', '...#...'],
  ['.......', '...#...', '...#...', '.#####.', '...#...', '...#...', '.......'],
  ['.......', '.......', '.......', '.#####.', '.......', '.......', '.......'],
  ['.......', '#######', '#######', '.#####.', '..###..', '...#...', '.......'],
]

export function journal() {
  const page = canvas(569, 320)
  let game = null
  let panel = ''
  let items = []
  let pictures = []
  let row = 'choices'
  let at = { map: 0, shelf: 0, choices: 0 }
  // The map lies in her hand: it follows the arrow keys until it is let go.
  let held = false
  let wait = 0
  let open = null
  let notes = null
  let pocket = -1
  let now = 0
  let dirty = false

  const short = () => panel === 'confirm'
  const ways = () =>
    [wandered(game) && !game.away && 'map', items.length && 'shelf', 'choices'].filter(Boolean)
  const longest = () => ({ map: glyphs.length, shelf: items.length, choices: short() ? 2 : 4 })[row]

  function drag(press, down) {
    for (const [name, code] of Object.entries(arrows)) {
      if (press[name]) wait = 40
      else if (!down[name] || --wait) continue
      else wait = 6
      chartKey({ code })
      dirty = true
    }
  }

  function turn(press) {
    const input = {
      left: press.left,
      right: press.right,
      use: press.use || press.enter,
      jump: press.jump,
      upTap: press.up,
      drop: press.down,
    }
    if (Object.values(input).some(Boolean) && !open.press(input)) back()
  }

  function walk(press) {
    const way = ways()
    const to = way.indexOf(row) + (press.down ? 1 : 0) - (press.up ? 1 : 0)
    row = way[Math.max(0, Math.min(way.length - 1, to))]
    const along = at[row] + (press.right ? 1 : 0) - (press.left ? 1 : 0)
    at[row] = Math.max(0, Math.min(longest() - 1, along))
  }

  function answer() {
    if (row === 'choices') {
      if (at.choices === longest() - 1) return 'again'
      if (short() || at.choices === 2) return 'continue'
      if (!at.choices) {
        pocket = pockets.indexOf(equipped(game.wild))
        return
      }
      notes = fieldNotes(game, (item) => {
        open = take(game.wild, item)
      })
      return
    }
    if (row === 'shelf') open = take(game.wild, items[at.shelf])
    else if (at.map) lenses[at.map - 1].onclick()
    else held = true
  }

  /** Puts away what she reads, or lets go of the map. False if there was neither. */
  function back() {
    if (pocket >= 0) {
      pocket = -1
      dirty = true
      return true
    }
    if (notes && !open) {
      if (!notes.back()) {
        notes = null
        chart(game)
      }
      dirty = true
      return true
    }
    if (!open && !held) return false
    open?.away()
    open = null
    held = false
    dirty = true
    return true
  }

  return {
    open(g, which) {
      back()
      notes = null
      game = g
      panel = which
      // Right after loading nobody has looked at what the save says about the lands.
      if (!g.wild) lands().near(g, landPack)
      items = short() || !g.wild ? [] : shelved(g.wild)
      pictures = items.map(pictureOf)
      row = 'choices'
      at = { map: 0, shelf: 0, choices: short() ? 0 : 2 }
      chart(g)
      dirty = true
    },
    back,
    /** What she presses while it is open. Answers with what she has chosen at its foot. */
    press(press, down) {
      const pressed = press.enter || press.jump || press.use
      const moved = press.left || press.right || press.up || press.down
      if (open) return turn(press)
      if (notes) {
        if (notes.press(press, down)) dirty = true
        return
      }
      if (held) return pressed ? void back() : drag(press, down)
      if (!pressed && !moved) return
      dirty = true
      if (pocket >= 0) {
        if (pressed) {
          equip(game.wild, pockets[pocket])
          pocket = -1
          return 'continue'
        }
        pocket = movePocket(game.wild, pocket, +!!press.right - +!!press.left, +!!press.down - +!!press.up)
        return
      }
      if (pressed) return answer()
      // Where there is nothing but the two choices, every arrow goes from one to the other.
      if (short()) at.choices = press.right || press.down ? 1 : 0
      else walk(press)
    },
    /** Whether it looks different from the last time it was drawn. */
    get stirs() {
      return dirty || !!open
    },
    draw(ctx, dt) {
      now += dt
      if (dirty) {
        const b = page.getContext('2d')
        b.clearRect(0, 0, page.width, page.height)
        lay(b)
      }
      dirty = false
      ctx.drawImage(page, 0, 0)
      if (open) reading(brush(ctx), open, layoutFor(scene), now)
    },
  }

  function lay(ctx) {
    if (pocket >= 0) return bag(ctx, game.wild, pocket)
    if (notes) return notes.draw(ctx)
    const d = pixels(ctx)
    const place = short() ? rows.short : items.length ? rows.full : rows.plain
    const edge = short() ? 97 : 18
    sheet(d, edge, place.top, 569 - 2 * edge, place.bottom - place.top)
    const heading = journalWords[panel]
    text(ctx, heading, 284, place.title, peach, true, true)
    const chosen = row === 'shelf' ? items[at.shelf].name : location.textContent
    text(ctx, chosen, 284, place.place, row === 'shelf' ? peach : paper, true)
    if (!short()) {
      ctx.drawImage(map, left, place.map)
      if (ways()[0] === 'map') tools(d, place.map)
      if (items.length) shelf(ctx, d, place.shelf)
    }
    text(ctx, stats.textContent, 284, place.stats, ice, true)
    const confirm = panel === 'confirm'
    const { cancel, goOn, reset, again } = journalWords
    const options = confirm ? [cancel, reset] : [inventoryWords.title, fieldWords.title, goOn, again]
    for (const [i, word] of options.entries())
      choice(
        ctx,
        word,
        (confirm ? 234 : 134) + i * 100,
        place.choices,
        row === 'choices' && at.choices === i,
      )
  }

  function tools(d, y) {
    if (held) outline(d, left, y, map.width, map.height)
    for (const [i, glyph] of glyphs.entries()) {
      const x = left + 6 + i * 17
      const on = row === 'map' && at.map === i
      const pale = i > 0 && lenses[i - 1].disabled
      d(on ? peach : '#515880', x, y + 6, 15, 15)
      d(on ? '#382942' : '#171e3d', x + 1, y + 7, 13, 13)
      for (const [v, line] of glyph.entries())
        for (const [u, dot] of [...line].entries())
          if (dot === '#') d(pale ? '#515880' : on ? peach : paper, x + 4 + u, y + 10 + v)
    }
  }

  // As many as there is room for, with the one she is looking at among them.
  function shelf(ctx, d, y) {
    const from = Math.max(0, Math.min(items.length - fits, at.shelf - (fits >> 1)))
    const shown = pictures.slice(from, from + fits)
    const start = left + ((map.width - shown.length * across) >> 1)
    for (const [i, picture] of shown.entries()) {
      const x = start + i * across + 2
      const on = row === 'shelf' && from + i === at.shelf
      ctx.drawImage(picture, x, y - (on ? 2 : 0))
      d(on ? peach : '#515880', x, y + icon.h, icon.w, on ? 2 : 1)
    }
    if (from) more(d, start - 8, y + 11, -1)
    if (from + fits < items.length) more(d, start + fits * across + 4, y + 11, 1)
  }
}

function bag(ctx, w, pocket) {
  const b = brush(ctx)
  const { d } = b
  sheet(d, 196, 50, 176, 220)
  text(ctx, inventoryWords.title, 284, 64, peach, true, true)
  for (const [i, tool] of pockets.entries()) {
    const x = 236 + (i % 3) * 48
    const y = 112 + Math.floor(i / 3) * 48
    const known = owns(w, tool)
    d(i === pocket ? peach : known ? '#515880' : '#272e50', x - 21, y - 21, 42, 42)
    d(i === pocket ? '#382942' : '#171e3d', x - 19, y - 19, 38, 38)
    if (known) toolIcon(b, x, y, tool)
    if (tool === equipped(w)) d('#f57363', x - 6, y + 18, 12, 3)
  }
  text(ctx, inventoryWords.tools[pockets[pocket]], 284, 243, paper, true)
}

function more(d, x, y, way) {
  for (let i = 0; i < 4; i++) d(peach, x + (way > 0 ? i : 3 - i), y + i, 1, 7 - 2 * i)
}

function outline(d, x, y, w, h) {
  d(peach, x - 1, y - 1, w + 2)
  d(peach, x - 1, y + h, w + 2)
  d(peach, x - 1, y, 1, h)
  d(peach, x + w, y, 1, h)
}

function sheet(d, x, y, w, h) {
  d('#080c1ea8', 0, 0, 569, 320)
  d(ink, x - 2, y - 2, w + 4, h + 6)
  d('#b8755e', x, y, w, h)
  d('#202744', x + 1, y + 1, w - 2, h - 2)
  d('#121933', x + 4, y + 4, w - 8, h - 8)
  for (const u of [x + 2, x + w - 3]) {
    for (const v of [y + 2, y + h - 3]) {
      d(peach, u - 2, v, 5)
      d(peach, u, v - 2, 1, 5)
      d(paper, u, v)
    }
  }
}

function choice(ctx, value, x, y, selected) {
  const d = pixels(ctx)
  d(selected ? peach : '#515880', x - 43, y - 5, 87, 18)
  d(selected ? '#382942' : '#171e3d', x - 42, y - 4, 85, 16)
  if (selected) more(d, x - 35, y, 1)
  text(ctx, value, x + 2, y, selected ? peach : paper, true)
}
