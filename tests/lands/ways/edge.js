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
  {
    does: 'puzzle 7: the goat takes them both to the hay',
    at: [89, 55],
    needs: [],
    gives: ['hay', 'stone-hay'],
  },
  {
    does: 'puzzle 9: eight stones laid down for the stranger',
    at: [94, 33],
    needs: ['hay'],
    gives: ['bridge'],
  },
  { does: 'puzzle 11: the lens for the evening', at: [88, 33], needs: ['item:lens'], gives: ['strip'] },
  { does: 'puzzle 11: his coat for Ori', at: [90, 49], needs: ['item:coat'], gives: ['flies'] },
  { enters: 'the glider to the Landing', at: [207, 25], needs: ['strip', 'flies'] },
  {
    does: 'puzzle 12: four swings on the pin',
    at: [89, 55],
    needs: ['gear:cable', 'hay'],
    gives: ['pin'],
  },
  {
    does: 'puzzle 12: the house under the island',
    at: [121, 49],
    needs: ['pin'],
    gives: ['held', 'free'],
  },
]
