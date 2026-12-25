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
  {
    does: 'puzzle 7: the iron of the other side up to the ticket',
    at: [142, 23],
    gives: ['shower-off', 'page:ticket'],
  },
  {
    does: 'puzzle 8: the number of the ticket, read as the duck reads it',
    at: [151, 14],
    needs: ['page:ticket'],
    gives: ['underside/drawers', 'odd:underside'],
  },
  {
    does: 'puzzle 9: the tune at the shell',
    at: [124, 50],
    needs: ['gear:handheld', 'tape:tide'],
    gives: ['tide', 'square:underside-2'],
  },
  {
    does: 'puzzle 10: a stone from the lake, a splash, and she in the basket',
    at: [86, 9],
    gives: ['moon', 'tide', 'square:underside-2'],
  },
  { enters: 'puzzle 11: through the wall as the basket goes by', at: [90, 21], needs: ['moon'] },
  { does: 'the tin swimmer, wound up', at: [35, 4], needs: ['item:key'], gives: ['swimmer'] },
  { does: "Ren's mug, from the pond onto its ring", at: [29, 13], gives: ['mug'] },
  {
    does: 'the hair dryer, with a cable from one socket to the other',
    at: [152, 13],
    needs: ['gear:cable'],
    gives: ['dryer'],
  },
  {
    does: 'the girl under the boards of the old page',
    at: [44, 49],
    needs: ['gear:handheld'],
    gives: ['girl:underside'],
  },
]
