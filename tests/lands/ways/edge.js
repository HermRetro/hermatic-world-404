// What of the edge neither walking nor trying finds out: whoever only tries does not steer a floor, throws no
// stone and is not in two places at once. Each line is played with keys in tests/lands/edge-puzzles-*.test.mjs.
export default [
  { does: 'puzzle 1: called home with her on it', at: [50, 43], gives: ['called'] },
  { does: 'puzzle 3: the far left end of the floor in the tunnel', at: [65, 44], gives: ['ledge'] },
  { does: 'puzzle 4: once over all the keys', at: [48, 64], gives: ['keys'] },
  // A stone through the slot in the chimney, then up on the floor it brought down.
  {
    does: 'puzzle 5: the guest room',
    at: [70, 21],
    gives: ['candle', 'square:edge-4', 'page:nell-8'],
  },
  // To the slot in the cliff with a stone in the middle of the floor, and the stone at the wedge.
  { does: 'puzzle 6: ballast', at: [89, 55], gives: ['wedge', 'chute', 'page:cal-5'] },
]
