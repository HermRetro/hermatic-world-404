export const sites = [
  {
    id: 'pine-tracks',
    x: -1540,
    kind: 'gather',
    label: 'Read tracks',
    notice: 'Hooves lead west past camp.',
    after: 'Two deep prints, a short hop.',
  },
  {
    id: 'pine-hart',
    x: -2236,
    rise: 76,
    kind: 'chime',
    label: 'Part ivy',
    requires: 'pine-tracks',
    hint: 'Whose tracks by the old oak?',
    notice: 'An ochre stag under the ivy.',
    after: 'The stone herd faces east.',
  },
]
