export const sites = [
  {
    id: 'prism-lens',
    x: 7384,
    rise: 76,
    kind: 'repair',
    label: 'Seat lens',
    requires: 'prism-vein',
    hint: 'A lens from the cave depths.',
    notice: 'The ridge mirror glints back.',
    after: 'A glint high on the ridge.',
  },
  {
    id: 'prism-mirror',
    x: 8468,
    rise: 76,
    kind: 'chime',
    label: 'Tilt mirror',
    requires: 'prism-lens',
    hint: 'Dark lens past Sky Garden.',
    notice: 'Seven colours on the ice.',
    after: 'The ice holds a second dawn.',
  },
]
