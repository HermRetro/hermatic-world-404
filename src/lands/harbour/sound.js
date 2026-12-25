import { at } from '../kit/place.js'
import { source } from '../sound/source.js'

// The sheltered rooms hear the harbour through boards, canvas or fog.
const shelter = (pitch, ...small) => ({ breath: [pitch, 1.4, 0.024], small })
const air = {
  'Puffin Row': shelter(320, ['puffin', 17, 0.38], ['cloth', 6, 0.55]),
  'The Rope Walk': shelter(210, ['creak', 13, 0.36], ['rope', 8, 0.35]),
  Arrivals: shelter(280, ['behind:bell', 23, 0.6], ['flap', 7, 0.4]),
  'The Flag Loft': shelter(260, ['cloth', 5, 0.6], ['behind:halyard', 11, 0.48]),
  'The Lee': shelter(190, ['cloth', 6, 0.45], ['behind:rope', 13, 0.55]),
  'The Scales': shelter(220, ['chain', 13, 0.32], ['creak', 9, 0.35]),
  'The Bilge': shelter(140, ['drip', 5, 0.4], ['behind:hull', 12, 0.6]),
  'The Pocket': shelter(185, ['behind:bell', 19, 0.52], ['cloth', 8, 0.38]),
  'The Nets': shelter(160, ['behind:bell', 17, 0.65], ['rope', 9, 0.3]),
  'The Quay': shelter(230, ['behind:hull', 11, 0.45], ['rope', 7, 0.32]),
  'The Dock': shelter(300, ['hull', 9, 0.36], ['halyard', 5, 0.4]),
  'The Keel Room': shelter(125, ['hull', 12, 0.38], ['behind:chain', 8, 0.44]),
}

export const aired = (room) => {
  const { name } = room
  if (!air[name]) return room
  const here = { ...room, air: air[name] }
  if (name === 'The Nets') return { ...here, music: { room: 'far', wind: 0 } }
  if (['The Lee', 'The Bilge', 'The Keel Room'].includes(name)) return { ...here, music: { wind: 0 } }
  return here
}

// The long ropes at each mast catch the wind a little apart. A note can finish after she passes.
const ropes = [
  [24, 32, -2],
  [66, 36, 0],
  [91, 55, -3],
  [106, 17, 3],
  [153, 21, 1],
  [170, 39, -1],
  [218, 11, 4],
  [226, 33, 2],
  [236, 51, -4],
]
export const heard = [
  ...ropes.flatMap(([col, row, root]) =>
    [0, 2].map((step) =>
      at(
        col + step,
        row - 4,
        source({
          sound: 'wires',
          note: root + step,
          every: 8 + step * 0.35,
          volume: 0.36,
          range: 390,
          free: true,
        }),
      ),
    ),
  ),
  at(148, 47, source({ sound: 'behind:bell', every: 21, volume: 0.66, range: 540, free: true })),
  at(123, 53, source({ sound: 'hull', every: 11, volume: 0.38, range: 360, free: true })),
]
