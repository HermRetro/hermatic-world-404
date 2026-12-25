export default [
  { does: 'the Cat goes ahead when she comes near the Hat', at: [171, 40], gives: ['cat-up'] },
  { does: 'puzzle 2: over the Hat with Up held, as far as the Wire', at: [168, 38], gives: ['wind'] },
  {
    does: 'puzzle 3: from the Chair both ways, round the fold and over the gap',
    at: [147, 36],
    gives: ['crossed'],
  },
  {
    does: 'puzzle 4: into the wardrobe on the old page, and out by its side door',
    at: [42, 56],
    needs: ['gear:handheld'],
    gives: ['page:crayon-8'],
  },
  {
    does: 'puzzle 6: Homeward beside the words',
    at: [13, 40],
    needs: ['gear:handheld', 'tape:homeward'],
    gives: ['not'],
  },
  {
    does: 'puzzle 7: past all eighteen windows without leaving the line, to the sill',
    at: [97, 37],
    gives: ['round'],
  },
  { does: 'sitting on the sill after the Round', at: [25, 36], needs: ['round'], gives: ['came'] },
  { does: 'the Chair at the table of the House', at: [117, 56], gives: ['chair'] },
  {
    does: 'Homeward before a window in which she sits',
    at: [73, 56],
    needs: ['gear:handheld', 'tape:homeward', 'lantern:overflow'],
    gives: ['home'],
  },
  // The secrets
  {
    does: 'secret 1: sitting on the bench while the light stands behind the paper',
    at: [125, 36],
    gives: ['sat'],
  },
  {
    does: 'secret 2: in the cloak at the bench behind, the lantern lifted for three seconds',
    at: [74, 36],
    needs: ['crossed'],
    gives: ['lantern:blank'],
  },
  {
    does: 'secret 8: with the handheld up beside the window of the Room',
    at: [45, 55],
    needs: ['gear:handheld'],
    gives: ['girl:blank'],
  },
  { does: 'the leaf on the door of the House', at: [115, 55], gives: ['page:visitors-10'] },
  {
    does: 'secret 5: from the ridge of the House uphill to the edge of the sheet',
    at: [101, 28],
    gives: ['odd:blank'],
  },
  { does: 'secret 14: sitting in the hole of the Nought at night', at: [22, 35], gives: ['seat'] },
]
