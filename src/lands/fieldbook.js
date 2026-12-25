import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { jetty } from '../frontier/routes.js'
import { knots, notesOf, pages, tie } from '../game/notes.js'
import { floorAt, regions } from '../trails/atlas.js'
import { herPlace, placeAt, worldMap } from './map.js'
import { clippings } from './shelf.js'
import { sketchbook } from './sketchbook.js'

const minuteOf = (w) => Math.floor((w.hour() * 60) % 1440)
const pair = (n) => String(n).padStart(2, '0')
export const clockOf = (page) => pair(Math.floor(page.minute / 60)) + ':' + pair(page.minute % 60)

function blank(g) {
  const { x, y } = g.away ? { x: jetty, y: floorAt(jetty) } : herPlace(g)
  const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
  return {
    id,
    x: Math.round(x),
    y: Math.round(y),
    place: g.away?.zone.name || placeAt(g, x, y) || g.trail || regions[g.region].name,
    port: g.away?.zone.id ?? '',
    minute: minuteOf(g.wild),
    sky: g.wild.weather(),
    sketch: '',
    paper: '',
    words: '',
  }
}

export const titleOf = (page) => page.place || [page.x, page.y].join(', ')

// The same loose sheets in the browser and on the desktop. Only pinned pages
// go into the game. Editing, placing a pin and trying a thread can all be undone.
export function fieldBook(g, save) {
  let fitPins = true
  const book = {
    at: Math.max(0, g.notes.entries.length - 1),
    pen: sketchbook(),
    draft: null,
    from: '',
    placing: false,
    removing: false,
    look: { x: 0, y: 0, zoom: 4 },
    get page() {
      return book.draft ?? g.notes.entries[book.at]
    },
    get total() {
      return g.notes.entries.length
    },
    get full() {
      return book.total >= pages
    },
    get editing() {
      return !!book.draft
    },
    papers: () => clippings(g.wild),
    get attached() {
      return book.page.paper && book.papers().find((item) => item.id === book.page.paper)
    },
    focus(fit = true) {
      book.look.x = book.page.x
      book.look.y = book.page.y
      fitPins = fit
    },
    pan(x, y) {
      const scale = 16 / book.look.zoom
      book.look.x += x * scale
      book.look.y += y * scale
      fitPins = false
    },
    zoom(by) {
      book.look.zoom = Math.max(1 / 16, Math.min(16, book.look.zoom * (by < 0 ? 0.5 : 2)))
      fitPins = false
    },
    drawMap(cv, tools = 0) {
      const { page, look, placing, from } = book
      if (fitPins) {
        // Keep both ends of a thread in reach when a phone turns. Leave
        // space on the right for the buttons until she moves the map herself.
        const first = g.notes.entries.find((item) => item.id === from)
        const points = placing ? [page] : first ? [page, first] : g.notes.entries
        const bounds = (axis) => {
          const all = points.map((one) => one[axis])
          const min = Math.min(...all),
            max = Math.max(...all)
          look[axis] = (max + min) / 2
          return Math.max(1, max - min)
        }
        const fit = Math.min((cv.width - 58 - tools) / bounds('x'), (cv.height - 78) / bounds('y'))
        look.zoom = Math.max(1 / 16, Math.min(6, 16 * fit))
        if (!placing) look.x += (tools / 2) * (16 / look.zoom)
      }
      const dots = worldMap(g, cv, look, { big: !placing, selected: page.id, from, tools })
      if (placing) crosshair(cv)
      return dots
    },
    get location() {
      if (!book.placing) return titleOf(book.page)
      const { x, y } = book.look
      return placeAt(g, x, y) || [Math.round(x), Math.round(y)].join(', ')
    },
    choose(id) {
      if (book.editing || book.removing || id === book.from) return
      const at = g.notes.entries.findIndex((p) => p.id === id)
      if (at === -1) return
      book.at = at
      book.pen = sketchbook(book.page.sketch)
      book.focus()
    },
    turn(by) {
      if (book.editing || !book.total) return
      const next = (i) => g.notes.entries[(book.at + by * i + book.total * 2) % book.total].id
      book.choose(next(1) === book.from ? next(2) : next(1))
    },
    edit(fresh = false) {
      if (fresh && book.full) return
      book.draft = fresh ? blank(g) : { ...book.page }
      book.pen = sketchbook(book.draft.sketch)
      book.focus()
    },
    move() {
      if (!book.placing) book.focus()
      else {
        const x = Math.round(book.look.x)
        const y = Math.round(book.look.y)
        Object.assign(book.draft, { x, y, port: '', place: placeAt(g, x, y) })
      }
      book.placing = !book.placing
    },
    pin() {
      const page = { ...book.draft, words: book.draft.words.trim(), sketch: book.pen.drawing }
      const entries = [...g.notes.entries]
      const at = entries.findIndex((p) => p.id === page.id)
      if (at < 0 && book.full) return
      if (at < 0) entries.push(page)
      else entries[at] = page
      book.draft = null
      g.notes = notesOf({ ...g.notes, entries })
      book.choose(page.id)
      save()
    },
    get tied() {
      return !!book.from && g.notes.threads.includes(tie(book.from, book.page.id))
    },
    get canTie() {
      return book.total >= 2 && (book.tied || g.notes.threads.length < knots)
    },
    thread() {
      if (book.total < 2) return
      if (!book.from) {
        book.from = book.page.id
        book.turn(1)
        return
      }
      if (!book.canTie) return
      const line = tie(book.from, book.page.id)
      const threads = book.tied ? g.notes.threads.filter((s) => s !== line) : [...g.notes.threads, line]
      g.notes = { ...g.notes, threads }
      book.from = ''
      save()
    },
    remove() {
      if (!book.removing) {
        book.removing = true
        return
      }
      const entries = g.notes.entries.filter((entry) => entry.id !== book.page.id)
      g.notes = notesOf({ ...g.notes, entries })
      book.removing = false
      book.at = Math.max(0, book.at - 1)
      if (entries.length) book.choose(book.page.id)
      else book.edit(true)
      save()
    },
    // Returns false if the next page back is the journal.
    back() {
      if (book.placing) {
        book.placing = false
        book.focus()
      } else if (book.removing) book.removing = false
      else if (book.from) {
        const id = book.from
        book.from = ''
        book.choose(id)
      } else if (book.editing && book.total) {
        book.draft = null
        book.choose(book.page.id)
      } else return false
      return true
    },
  }
  if (book.total) book.choose(book.page.id)
  else book.edit(true)
  return book
}

function crosshair(cv) {
  const d = pixels(cv.getContext('2d'))
  const x = Math.round(cv.width / 2)
  const y = Math.round(cv.height / 2)
  for (const n of [-10, 4]) {
    d('#10152e', x + n - 1, y - 2, 9, 5)
    d('#10152e', x - 2, y + n - 1, 5, 9)
    d('#fff3bb', x + n, y - 1, 7, 3)
    d('#fff3bb', x - 1, y + n, 3, 7)
  }
  d('#ff554c', x - 1, y - 1, 3, 3)
}
