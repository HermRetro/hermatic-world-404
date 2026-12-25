import { pack, requestSatchel } from '../stream/library.js'
import { landPack } from '../stream/rules.js'
import { saveNotes } from '../game/progress.js'
import { fieldWords } from '../lands/words.js'
import { $, all } from './elements.js'
import { chart } from './chart.js'
import { reader } from './reader.js'
import { fillShelf } from './shelf.js'
import { chartKey, redrawChart, wandered } from './world-chart.js'

// The inside of the journal: the map, the shelf and the paper she has taken from it.
export function journal(storage) {
  const dialog = $('#journal')
  const paper = reader()
  let game = null
  let notes = null
  const button = $('#field')
  const cv = $('#chart')
  for (const node of all('[data-note]')) node.textContent = fieldWords[node.dataset.note]
  for (const node of all('[data-pencil]'))
    node.setAttribute('aria-label', fieldWords.colors[Number(node.dataset.pencil)])

  function openNotes(id = '') {
    if (button.hidden || notes || paper.open) return
    const save = () => saveNotes(game, storage)
    const read = (item, done) => paper.read(game.wild, item, done)
    const close = () => {
      notes.shut()
      notes = null
      fill()
      button.focus({ preventScroll: true })
    }
    notes = pack('satchel').fieldNotes(game, save, read, close, id)
  }
  button.onclick = () => openNotes()
  // A short tap on a pin opens it directly. Panning and pinching still belong to the chart.
  let tap = null
  cv.addEventListener('pointerdown', (e) => {
    tap = e.isPrimary && e.button === 0 ? e : null
  })
  cv.addEventListener('pointercancel', () => (tap = null))
  cv.addEventListener('pointerup', (e) => {
    const start = tap
    tap = null
    if (!cv.pins?.length || start?.pointerId !== e.pointerId) return
    if (Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 6) return
    const box = cv.getBoundingClientRect()
    const x = ((e.clientX - box.left) * cv.width) / box.width
    const y = ((e.clientY - box.top) * cv.height) / box.height
    const id = pack('satchel').closestPin(cv.pins, x, y, Math.max(10, (11 * cv.width) / box.width))
    if (id) openNotes(id)
  })

  const choose = (item) =>
    paper.read(game.wild, item, () => {
      // Back to where she took it from.
      const buttons = [...$('#shelf').children]
      buttons.find((one) => one.dataset.id === item.id)?.focus({ preventScroll: true })
    })

  function fill() {
    // Right after loading nobody has looked at what the save says about the lands.
    if (!game.wild) pack('lands')?.near(game, landPack)
    button.hidden = !game.wild || !pack('satchel')
    // The map takes the room the shelf leaves.
    if (pack('satchel') && !paper.open) fillShelf(game, choose)
    chart(game)
  }

  dialog.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const used = paper.open ? paper.key(e) : notes ? notes.key(e) : cv.dataset.drawn && chartKey(e)
    if (used) e.preventDefault()
  }

  return {
    /** Shows what she has. Whatever is still missing for it is fetched and put in as it comes. */
    open(g) {
      game = g
      fill()
      const missing = async () => {
        const arrived = () => {
          if (game !== g || !dialog.open || $('#inside').hidden) return
          if (notes) return notes.papers()
          if (g.wild && pack('satchel') && $('#chart').dataset.drawn) {
            if (!paper.open) fillShelf(g, choose)
            redrawChart()
          } else fill()
        }
        await requestSatchel(['lands'], arrived)
        if (g.wild && pack('satchel')) await requestSatchel(pack('satchel').packsFor(g.wild), arrived)
        // Without it the old road is still worth looking at.
        if (game === g && dialog.open && wandered(g) && !pack('satchel')) chart(g, false)
      }
      missing()
    },
    close() {
      paper.shut()
      notes?.shut()
      notes = null
      game = null
    },
    /** Go back one layer, leaving the journal itself to its caller. */
    back() {
      if (paper.shut()) return true
      if (!notes) return false
      notes.back()
      return true
    },
    get reading() {
      return paper.open
    },
    frame: paper.frame,
    resize() {
      if (!game) return
      if (paper.open) return paper.resize()
      if (notes) return notes.resize()
      if ($('#chart').dataset.drawn) redrawChart()
    },
  }
}
