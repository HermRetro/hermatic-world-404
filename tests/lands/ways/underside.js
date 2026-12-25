// What walking and trying alone never finds out in the Underside: see README.md.
export default [
  { does: 'puzzle 1: down through the first pond and up through the second', at: [28, 9] },
  {
    does: 'puzzle 2: the restless stone, carried through the pond',
    at: [43, 5],
    gives: ['home:underside-1'],
  },
  { does: 'puzzle 4: three rings at the door Ren stands on', at: [27, 18], gives: ['door'] },
  { enters: 'puzzle 5: from the hatch, and right all the way', at: [115, 38] },
  { enters: 'puzzle 6: through the doorway of the old page', at: [106, 1], needs: ['gear:handheld'] },
]
