import { pack } from '../stream/library.js'
import { $ } from './elements.js'

// The row under the map: everything she can read again. It is one stop for the Tab key, and the arrow
// keys go along it.
const ways = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }

/** Fills the shelf. `choose` hears what she takes from it. */
export function fillShelf(g, choose) {
  const row = $('#shelf')
  const { shelved, pictureOf } = pack('satchel')
  const items = g.wild ? shelved(g.wild) : []
  // More of it may arrive while she is already looking through it.
  const held = row.contains(document.activeElement) ? document.activeElement['dataset'].id : null
  /** @type {HTMLButtonElement[]} */
  const buttons = items.map((item, i) => {
    const button = document.createElement('button')
    button.dataset.id = item.id
    button.dataset.sort = item.sort
    button.setAttribute('aria-label', item.name)
    button.title = item.name
    button.tabIndex = i ? -1 : 0
    button.append(pictureOf(item))
    button.onclick = () => choose(item)
    button.onfocus = () => {
      for (const one of buttons) one.tabIndex = one === button ? 0 : -1
    }
    return button
  })
  row.replaceChildren(...buttons)
  row.hidden = !items.length
  buttons.find((button) => button.dataset.id === held)?.focus()
  row.onkeydown = (e) => {
    const at = buttons.findIndex((button) => button === document.activeElement)
    const to = e.code === 'Home' ? 0 : e.code === 'End' ? buttons.length - 1 : at + ways[e.code]
    if (Number.isNaN(to)) return
    e.preventDefault()
    e.stopPropagation()
    buttons[Math.max(0, Math.min(buttons.length - 1, to))].focus()
  }
}
