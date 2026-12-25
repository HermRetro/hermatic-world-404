export default [
  // Walking and trying does not know that light moves the ground, so every door of the hill has two lines here:
  // what she does at it, and where she is then. The row is the one she stands in, not that of the floor.
  // The first half of the puzzles, 1 to 6.
  { does: 'puzzle 1: lantern 1 set down before the cliff', at: [192, 50], gives: ['jetty-door'] },
  { enters: 'the door in the rock', at: [180, 51], needs: ['thumbnail/jetty-door'] },
  { does: 'puzzle 2: the cord of lamp C', at: [133, 55], gives: ['front-door'] },
  { enters: "Luz's front door", at: [125, 55], needs: ['thumbnail/front-door'] },
  { does: 'puzzle 3: close behind the snail', at: [121, 73], gives: ['snail-door'] },
  { enters: 'the door of the snail', at: [132, 73], needs: ['thumbnail/snail-door'] },
  { does: 'puzzle 4: the flock crowds under a lamp', at: [172, 32], gives: ['shown'] },
  {
    does: 'puzzle 4: the kettle on its stand',
    at: [144, 55],
    needs: ['shown'],
    gives: ['kettle'],
  },
  { does: 'puzzle 4: Luz lends the glass', at: [140, 55], needs: ['kettle'], gives: ['lent'] },
  {
    does: 'puzzle 5: something on the mat, and the lens into the ring',
    at: [125, 55],
    needs: ['lent'],
    gives: ['bridge'],
  },
  { enters: 'the bridge', at: [108, 55], needs: ['thumbnail/bridge'] },
  { does: 'puzzle 6: the moths off lamp A', at: [104, 41], gives: ['shaft'] },

  // The second half, 7 to 12.
  {
    does: 'puzzle 7: a boot in the paper wall, and lantern 1 over it',
    at: [173, 51],
    needs: ['jetty-door'],
    gives: ['paper-wall'],
  },
  { does: 'puzzle 8: the chain, pulled from inside the wall', at: [137, 39], gives: ['plate'] },
  { enters: 'the last chamber of the album', at: [149, 41], needs: ['thumbnail/plate'] },
  {
    does: 'puzzle 9: the lantern in its coat of moths up to the arm, the lens, the crank and the bell',
    at: [104, 21],
    needs: ['lent'],
    // The light is gone again as soon as nobody holds it there, so the ride belongs to it.
    gives: ['flue', 'road/home-thumbnail'],
  },
  {
    does: 'puzzle 10: a bottle in the thin wall and a lantern before the way',
    at: [160, 69],
    gives: ['contrary-door'],
  },
  { enters: 'the nook', at: [170, 69], needs: ['thumbnail/contrary-door'] },
  // Four of the places are in the hill, the fifth is the basket half way along its cable.
  { does: 'puzzle 11: five stamps', at: [43, 53], gives: ['stamps'] },
  {
    does: 'puzzle 12: the tin bird is wound and let go when it looks',
    at: [151, 55],
    needs: ['item:sparrow', 'item:key'],
    gives: ['perched', 'sparrow', 'item:lens'],
  },

  // What there is to find.
  { does: 'the page in the porch', at: [163, 51], gives: ['page:crayon-5'] },
  { does: 'the third rack is knocked and slides', at: [137, 73], gives: ['rack'] },
  { does: 'the page behind it', at: [137, 73], needs: ['rack'], gives: ['page:crayon-4'] },
  { does: 'five racks from low to high', at: [140, 73], needs: ['rack'], gives: ['bottles'] },
  {
    does: 'the page at the end of the board, under its lamp',
    at: [188, 31],
    gives: ['page:visitors-9'],
  },
  { does: 'a jump off the stone, with it off to the right', at: [184, 31], gives: ['odd:thumbnail'] },
  {
    does: 'somebody on a bench, held still in the handheld',
    at: [174, 31],
    needs: ['gear:handheld'],
    gives: ['girl:thumbnail'],
  },
  { does: 'the letter', at: [139, 55], needs: ['letter:luz'], gives: ['sent:luz'] },
  { does: 'the lens in the third ring', at: [194, 50], needs: ['lent'], gives: ['farbench'] },
]
