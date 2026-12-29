// The keepsake is the light. Everything that leads up to it can be tried again
// after going downstairs, even if the weather has changed in the meantime.
const positions = {
  tide: [250, 334],
  glade: [277],
  spring: [251, 363],
  dial: [321],
  prism: [270, 366],
  den: [276, 424],
  orbit: [268, 344, 420],
}
export const orbitPath = [2, 0, 1]

export function trialFor(g, place) {
  if (!place.kind || g.discoveries.has(place.devices[0].unlock)) return
  return {
    points: positions[place.kind],
    parts: [0, 0, 0],
    charge: 0,
    ready: false,
    pulse: 0,
    lamp: 0,
    raised: -1,
    shadow: null,
  }
}

export function handles(room) {
  const { trial, place, floor } = room
  if (!trial || trial.ready || floor !== place.floors[1]) return []
  const label = { spring: 'Turn', prism: 'Turn', orbit: 'Tap' }[place.kind]
  if (!label) return []
  return trial.points.map((x, part) => ({ x, part, label, floor }))
}

// Each fitting accepts only the tools that would act on it. The bobbin catches a
// raised ring from the other plate. The glass can turn one facet without the belt.
export function contacts(room, tool) {
  const { trial, place, floor } = room
  if (!trial || trial.ready || floor !== place.floors[1]) return []
  switch (place.kind) {
    case 'tide':
      return tool === 'bobbin' && trial.raised !== -1 ? [{ x: trial.points[trial.raised], part: trial.raised }] : []
    case 'den':
      return tool === 'fork' ? trial.points.flatMap((x, part) => trial.parts[part] ? [] : [{ x, part }]) : []
    case 'glade':
      return tool === 'lens' ? [{ x: trial.points[0], part: 0 }] : []
    case 'prism':
      if (tool === 'lens') return handles(room)
      break
    case 'orbit':
      if (tool === 'fork') return handles(room)
  }
  return tool === 'bobbin' ? handles(room) : []
}

function freeFox(trial, i) {
  trial.parts[i] = 1
  trial.ready = !!(trial.parts[0] && trial.parts[1])
}

export function turnPart(room, i, tool) {
  const { place, trial: q } = room
  const a = q.parts
  switch (place.kind) {
    case 'tide':
      q.ready = i === q.raised
      break
    case 'den':
      freeFox(q, i)
      break
    case 'glade':
      q.lamp = 5
      break
    case 'spring':
      a[i] = 1 - a[i]
      q.ready = !!(a[0] && a[1])
      break
    case 'prism':
      a[i] = (a[i] + 1) % 3
      if (i === 1 && tool !== 'lens') a[0] = (a[0] + 1) % 3
      q.ready = a[0] === 2 && a[1] === 1
      break
    case 'orbit':
      if (i === orbitPath[q.charge]) q.charge++
      else {
        q.charge = +(i === orbitPath[0])
        a.fill(0)
      }
      a[i] = +!!q.charge
      q.ready = q.charge === orbitPath.length
      break
  }
  return q.ready ? 'chime' : 'turn'
}

export function observe(g, landing, dt) {
  const { room, hero: h } = g
  const { trial: q, place, floor } = room
  if (!q || q.ready || floor !== place.floors[1]) return
  q.pulse = Math.max(0, q.pulse - dt)
  q.lamp = Math.max(0, q.lamp - dt)
  const standing = h.ground === floor
  const i = standing ? q.points.findIndex((x) => Math.abs(x - h.x) <= 20) : -1
  switch (place.kind) {
    case 'tide':
      if (i !== -1 && landing && i === q.raised) q.ready = true
      else {
        // A charged float stays up while she crosses in the air. Walking over
        // the middle opens the bypass valve and the two water levels equalise.
        if (standing && (i < 0 || i === q.raised)) {
          q.charge = 0
          q.raised = -1
        }
        if (i !== -1) {
          q.charge = Math.min(1, q.charge + dt * 2)
          if (q.charge === 1) q.raised = 1 - i
        }
      }
      break
    case 'glade':
      if (q.lamp || (standing && Math.abs(h.x - q.points[0]) < 42 && !h.vx)) q.charge += dt / 2.25
      else q.charge = Math.max(0, q.charge - dt * 3)
      q.ready = q.charge >= 1
      break
    case 'dial':
      q.shadow = standing ? h.x - 64 : null
      if (standing && Math.abs(q.shadow - q.points[0]) <= 12) q.charge += dt * 1.65
      else q.charge = 0
      q.ready = q.charge >= 1
      break
    case 'den':
      if (landing && i !== -1) freeFox(q, i)
  }
  if (q.ready) return 'chime'
}
