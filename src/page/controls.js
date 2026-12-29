import { all } from './elements.js'

const bindings = new Map([
  ['KeyA', 'left'],
  ['ArrowLeft', 'left'],
  ['KeyD', 'right'],
  ['ArrowRight', 'right'],
  ['Space', 'jump'],
  ['ArrowUp', 'up'],
  ['KeyW', 'up'],
  ['KeyE', 'use'],
  ['KeyF', 'tool'],
  ['KeyS', 'drop'],
  ['ArrowDown', 'drop'],
])

// What means something together with a held Down, or a held E, which has the handheld before her eyes.
const joins = {
  drop: new Set(['left', 'right', 'jump']),
  use: new Set(['jump']),
  tool: new Set(['jump']),
}

export function controls(restart, pause, map, inventory) {
  const held = new Map()
  const taps = new Set()
  let direction = null,
    frames = 0
  const buttons = all('[data-key]')
  const active = (key) => [...held.values()].includes(key)
  function highlight() {
    for (const button of buttons) button.classList.toggle('down', active(button.dataset.key))
  }
  function press(id, key) {
    if (!active(key)) taps.add(key)
    held.set(id, key)
    if (key === 'left' || key === 'right') {
      direction = key
      frames = 6
    }
    highlight()
  }
  // A finger that began on Down or E may slide on: it keeps that key and adds the one it has reached, so that
  // Down with a direction crawls, Down with Jump drops, and one thumb holds E and presses Jump. From Down, E
  // counts when the finger is lifted over it.
  const second = (id) => id + '+'
  const reached = ({ clientX, clientY }) => {
    const there = document.elementFromPoint(clientX, clientY)
    return buttons.find((button) => button.contains(there))?.dataset.key
  }
  function slide(e) {
    const added = joins[held.get(e.pointerId)]
    if (!added) return
    const key = reached(e)
    const id = second(e.pointerId)
    if (held.get(id) === key) return
    held.delete(id)
    if (added.has(key)) press(id, key)
    else highlight()
  }
  function lift(e) {
    if (held.get(e.pointerId) === 'drop' && reached(e) === 'use') taps.add('use').add('drop')
    release(e.pointerId)
  }
  function release(id) {
    held.delete(second(id))
    if (!held.delete(id)) return
    if (active('left') || active('right')) frames = 0
    highlight()
  }
  function discardTaps() {
    frames = 0
    taps.clear()
  }
  function clear() {
    held.clear()
    discardTaps()
    highlight()
  }
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return
    if (!e.repeat && e.code === 'KeyR') restart()
    if (!e.repeat && e.code === 'KeyM') map()
    if (!e.repeat && e.code === 'KeyI') inventory?.()
    if (e.code === 'Escape') {
      e.preventDefault()
      if (!e.repeat) pause()
    }
    if (document.querySelector('dialog[open]')) return
    const key = bindings.get(e.code)
    if (!key) return
    e.preventDefault()
    if (!e.repeat) press(e.code, key)
  })
  document.addEventListener('keyup', (e) => release(e.code))
  for (const button of buttons) {
    button.onpointerdown = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      press(e.pointerId, button.dataset.key)
    }
    button.onpointermove = slide
    button.onpointerup = lift
    button.onlostpointercapture = button.onpointercancel = (e) => release(e.pointerId)
    button.oncontextmenu = (e) => e.preventDefault()
    button.onclick = (e) => {
      if (!e.detail) {
        press('keyboard', button.dataset.key)
        release('keyboard')
      }
    }
  }
  return {
    clear,
    discardTaps,
    read() {
      let move = frames > 0 ? direction : null
      for (const key of held.values()) if (key === 'left' || key === 'right') move = key
      if (frames > 0) frames--
      const input = {
        left: move === 'left',
        right: move === 'right',
        up: active('up') || taps.has('up'),
        upTap: taps.has('up'),
        use: taps.has('use'),
        holdUse: active('use'),
        tool: taps.has('tool'),
        holdTool: active('tool'),
        jump: taps.has('jump'),
        held: active('jump'),
        drop: taps.has('drop'),
        down: active('drop') || taps.has('drop'),
      }
      taps.clear()
      return input
    },
  }
}
