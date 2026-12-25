// Match the browser's six-tick directional taps. A direction pressed in the
// journal must be released before it can move the character on resume.
export function controls() {
  let direction
  let remaining = 0
  const blocked = new Set()
  function clear(held) {
    remaining = 0
    for (const key of ['left', 'right', 'up', 'down', 'jump', 'use']) {
      if (held[key]) blocked.add(key)
      else blocked.delete(key)
    }
  }
  function read(held, press) {
    for (const key of blocked) if (!held[key] || press[key]) blocked.delete(key)
    if (press.left || press.right) {
      direction = press.right ? 'right' : 'left'
      remaining = 6
    }
    const left = held.left && !blocked.has('left')
    const right = held.right && !blocked.has('right')
    if (left !== right) direction = left ? 'left' : 'right'
    const move = left || right || remaining > 0 ? direction : null
    if (remaining > 0) remaining--
    return {
      left: move === 'left',
      right: move === 'right',
      held: held.jump && !blocked.has('jump'),
      jump: press.jump,
      use: press.use || press.enter,
      holdUse: !!held.use && !blocked.has('use'),
      up: (held.up && !blocked.has('up')) || press.up,
      upTap: press.up,
      down: held.down && !blocked.has('down'),
      drop: press.down,
    }
  }
  return { clear, read }
}
