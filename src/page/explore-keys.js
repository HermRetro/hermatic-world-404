import { controls } from '../native/input.mjs'

const bindings = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  KeyE: 'use',
  KeyI: 'journal',
  KeyJ: 'journal',
  KeyF: 'enter',
  KeyQ: 'next',
  Digit1: 'one',
  Digit2: 'two',
  Digit3: 'three',
  Digit4: 'four',
  Space: 'jump',
}

// Keep a short tap even between two simulation ticks. Resuming with a
// direction held in a menu must never walk straight off a landing.
export function keyboard() {
  const controller = controls()
  const held = new Set()
  let pressed = {}
  const down = (action) => [...held].some((code) => bindings[code] === action)
  window.addEventListener('keyup', (e) => held.delete(e.code))
  return {
    press(e) {
      const action = bindings[e.code]
      if (!action || (e.code === 'Space' && e.target instanceof HTMLButtonElement)) return
      e.preventDefault()
      if (e.repeat) return
      if (!down(action)) pressed[action] = true
      held.add(e.code)
    },
    clear() {
      controller.clear({})
      pressed = {}
      held.clear()
    },
    read() {
      const buttons = {}
      for (const code of held) buttons[bindings[code]] = true
      const input = controller.read(buttons, pressed)
      pressed = {}
      return input
    },
  }
}
