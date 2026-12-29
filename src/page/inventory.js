import { brush } from '../art/brush.js'
import { toolIcon } from '../art/tools.js'
import { equip, equipped, movePocket, owns, pockets } from '../game/inventory.js'
import { inventoryWords as words } from '../lands/words.js'
import { $ } from './elements.js'

const arrows = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1],
}

function picture(canvas, tool) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, 24, 24)
  toolIcon(brush(ctx), 12, 12, tool)
}

export function inventory(toggle) {
  const bag = $('#bag')
  const panel = $('#inventory')
  const name = $('#tool-name')
  const hand = $('[data-key="tool"]')
  let world
  let last
  let cursor = 0

  $('#inventory-title').textContent = words.title
  $('#fold').setAttribute('aria-label', words.close)
  $('#fold').onclick = bag.onclick = toggle
  panel.oncancel = (e) => {
    e.preventDefault()
    toggle()
  }
  // A press inside the bag belongs to the bag, even when that press also shuts it.
  panel.onkeydown = (e) => {
    // Focus can linger on a slot until the next frame after closing the dialog.
    if (!panel.open || e.ctrlKey || e.altKey || e.metaKey) return
    e.stopPropagation()
    const way = arrows[e.code]
    if (way) {
      e.preventDefault()
      focus(movePocket(world, cursor, way[0], way[1]))
    } else if (['Escape', 'KeyI', 'KeyM'].includes(e.code)) {
      e.preventDefault()
      if (!e.repeat) toggle()
    } else if (['KeyE', 'KeyF'].includes(e.code)) {
      e.preventDefault()
      if (!e.repeat) choose(cursor)
    }
  }
  function choose(index) {
    if (equip(world, pockets[index])) toggle()
  }
  function focus(index) {
    slots[index].focus({ preventScroll: true })
  }
  const slots = pockets.map((tool, i) => {
    const slot = document.createElement('button')
    slot.onclick = () => choose(i)
    slot.onfocus = () => {
      cursor = i
      name.textContent = words.tools[tool]
    }
    $('#pockets').append(slot)
    return slot
  })

  return {
    open(w) {
      world = w
      for (const [i, tool] of pockets.entries()) {
        const slot = slots[i]
        const known = owns(w, tool)
        slot.disabled = !known
        slot.replaceChildren()
        slot.setAttribute('aria-hidden', String(!known))
        if (!known) {
          slot.removeAttribute('aria-label')
          slot.removeAttribute('aria-pressed')
          continue
        }
        slot.setAttribute('aria-label', words.tools[tool])
        slot.setAttribute('aria-pressed', String(tool === equipped(w)))
        const icon = document.createElement('canvas')
        icon.width = icon.height = 24
        icon.setAttribute('aria-hidden', 'true')
        picture(icon, tool)
        slot.append(icon)
      }
      panel.showModal()
      focus(pockets.indexOf(equipped(w)))
    },
    close() {
      panel.close()
      world = null
    },
    update(g, blocked) {
      hand.parentElement.hidden = !g.started || blocked
      const tool = equipped(g.wild)
      if (tool === last) return
      last = tool
      const word = words.tools[tool]
      hand.setAttribute('aria-label', word)
      hand.title = word + ' (F)'
      picture(hand.querySelector('canvas'), tool)
    },
  }
}
