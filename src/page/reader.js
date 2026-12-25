import { layoutFor } from '../scene/layout.js'
import { pack } from '../stream/library.js'
import { $ } from './elements.js'

// A paper out of her journal, as large and with the same keys as in the world.
const keys = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  KeyE: 'use',
  ArrowUp: 'upTap',
  KeyW: 'upTap',
  ArrowDown: 'drop',
  KeyS: 'drop',
}

export function reader() {
  const dialog = $('#journal')
  const cv = $('#paper')
  const [back, turn, away] = [$('#back'), $('#turn'), $('#away')]
  let open = null
  let now = 0

  function paint() {
    if (!open) return
    const { brush, reading } = pack('satchel')
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, cv.width, cv.height)
    reading(brush(ctx), open.taken, open.layout, now)
  }

  function resize() {
    if (!open) return
    open.layout = layoutFor($('#scene'))
    cv.width = open.layout.W
    cv.height = open.layout.H
    show()
  }

  function show() {
    // Its leaves are cut for the view when it is painted.
    paint()
    const { paper } = open.taken
    const last = paper.leaves.length - 1
    const held = document.activeElement
    back.hidden = !last
    turn.hidden = !last
    back.disabled = !paper.leaf
    turn.disabled = paper.leaf === last
    // Whoever reads with the keyboard always stands on something that still answers.
    if (!$('#leaves').contains(held) || held['disabled'])
      (turn.hidden || turn.disabled ? away : turn).focus({ preventScroll: true })
    $('#told').textContent = pack('satchel').told(paper)
  }

  function shut() {
    if (!open) return false
    const { taken, done } = open
    taken.away()
    open = null
    dialog.classList.remove('reading')
    $('#leaves').hidden = true
    $('#told').textContent = ''
    done()
    return true
  }

  function press(input) {
    if (open.taken.press(input)) show()
    else shut()
  }

  back.onclick = () => press({ left: true })
  turn.onclick = () => press({ right: true })
  away.onclick = () => press({ jump: true })
  // The left third of the picture turns back, the rest goes on.
  cv.onclick = (e) => {
    const { left, width } = cv.getBoundingClientRect()
    press(e.clientX < left + width / 3 ? { left: true } : { use: true })
  }

  return {
    get open() {
      return !!open
    },
    /** Opens something from the shelf. `done` is called once it has been put away. */
    read(w, item, done) {
      open = { taken: pack('satchel').take(w, item), done, layout: null }
      dialog.classList.add('reading')
      $('#leaves').hidden = false
      resize()
    },
    shut,
    resize,
    /** One frame of a turning leaf. */
    frame(ms) {
      now = ms / 1000
      paint()
    },
    /** True if the key was meant for the paper. */
    key(e) {
      const name = keys[e.code]
      if (!open || !name) return false
      if (!e.repeat) press({ [name]: true })
      return true
    },
  }
}
