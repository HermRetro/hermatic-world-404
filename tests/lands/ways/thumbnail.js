export default [
  // Walking and trying does not know that light moves the ground, so every door of the hill has two lines here:
  // what she does at it, and where she is then. The first half of the puzzles, 1 to 6.
  { does: 'puzzle 1: lantern 1 set down before the cliff', at: [192, 51], gives: ['jetty-door'] },
  { enters: 'the door in the rock', at: [180, 52], needs: ['thumbnail/jetty-door'] },
  { does: 'puzzle 2: the cord of lamp C', at: [133, 56], gives: ['front-door'] },
  { enters: "Luz's front door", at: [125, 56], needs: ['thumbnail/front-door'] },
  { does: 'puzzle 3: close behind the snail', at: [121, 74], gives: ['snail-door'] },
  { enters: 'the door of the snail', at: [132, 74], needs: ['thumbnail/snail-door'] },
  { does: 'puzzle 4: the flock crowds under a lamp', at: [172, 33], gives: ['shown'] },
  {
    does: 'puzzle 4: the kettle on its stand',
    at: [144, 56],
    needs: ['shown'],
    gives: ['kettle'],
  },
  { does: 'puzzle 4: Luz lends the glass', at: [140, 56], needs: ['kettle'], gives: ['lent'] },
  {
    does: 'puzzle 5: something on the mat, and the lens into the ring',
    at: [125, 56],
    needs: ['lent'],
    gives: ['bridge'],
  },
  { enters: 'the bridge', at: [108, 56], needs: ['thumbnail/bridge'] },
  { does: 'puzzle 6: the moths off lamp A', at: [104, 42], gives: ['shaft'] },
]
