import { pack, requestBook } from '../stream/library.js'
import { landPack } from '../stream/rules.js'
import { $ } from './elements.js'
import { chart } from './chart.js'
import { reader } from './reader.js'
import { fillShelf } from './shelf.js'
import { chartKey, redrawChart, wandered } from './world-chart.js'

// The inside of the journal: the map, the shelf and the paper she has taken from it.
export function journal() {
  const dialog = $('#journal')
  const paper = reader()
  let game = null

  const choose = (item) =>
    paper.read(game.wild, item, () => {
      // Back to where she took it from.
      const buttons = [...$('#shelf').children]
      buttons.find((one) => one.dataset.id === item.id)?.focus({ preventScroll: true })
    })

  function fill() {
    // Right after loading nobody has looked at what the save says about the lands.
    if (!game.wild && game.country) pack('lands')?.near(game, landPack)
    // The map takes the room the shelf leaves.
    if (pack('book') && !paper.open) fillShelf(game, choose)
    chart(game)
  }

  dialog.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const used = paper.open ? paper.key(e) : $('#chart').dataset.drawn && chartKey(e)
    if (used) e.preventDefault()
  }

  return {
    /** Shows what she has. Whatever is still missing for it is fetched and put in as it comes. */
    open(g) {
      game = g
      fill()
      const missing = async () => {
        const arrived = () => {
          if (game !== g || !dialog.open) return
          if (g.wild && pack('book') && $('#chart').dataset.drawn) {
            if (!paper.open) fillShelf(g, choose)
            redrawChart()
          } else fill()
        }
        await requestBook(['lands'], arrived)
        if (g.wild && pack('book')) await requestBook(pack('book').visited(g.wild.seen), arrived)
        // Without it the old road is still worth looking at.
        if (game === g && dialog.open && wandered(g) && !pack('book')) chart(g, false)
      }
      missing()
    },
    close() {
      paper.shut()
      game = null
    },
    /** Puts the paper away. False if there was none. */
    back: () => paper.shut(),
    get reading() {
      return paper.open
    },
    frame: paper.frame,
    resize() {
      if (!game) return
      paper.resize()
      if ($('#chart').dataset.drawn) redrawChart()
    },
  }
}
