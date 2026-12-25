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
  { does: 'puzzle 11: the lens for the evening', at: [84, 33], needs: ['item:lens'], gives: ['strip'] },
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
  // Finds and secrets, played in tests/lands/edge-life.test.mjs.
  { does: 'sitting beside the brick, and up the road with it', at: [95, 49], gives: ['square:edge-1'] },
  {
    does: 'the soot trusts whoever has given away a stone',
    at: [102, 87],
    needs: ['hay'],
    gives: ['square:edge-2'],
  },
  { does: 'off the floor of the hall at the blue nest', at: [65, 44], gives: ['square:edge-3'] },
  { does: 'three seconds on the bench at the end of the road', at: [90, 33], gives: ['lantern:edge'] },
  { does: 'standing still where no bird sits', at: [22, 33], gives: ['odd:edge', 'edge/lodger'] },
  {
    does: 'behind the star door while stars fall',
    at: [62, 11],
    gives: ['star', 'sky:stars'],
  },
  { does: 'his letter for Ori', at: [94, 49], needs: ['letter:ori'], gives: ['sent:ori'] },
  {
    does: 'the old road to its end',
    at: [195, 33],
    needs: ['gear:handheld'],
    gives: ['girl:edge'],
  },
  { does: 'the last chair', at: [134, 60], gives: ['edge/chair'] },
  { does: 'the tenth glove', at: [86, 87], gives: ['edge/glove', 'edge/gloves'] },
  {
    does: 'starlight for the lamp',
    at: [91, 33],
    needs: ['home:edge-1'],
    gives: ['edge/ear'],
  },
  { does: 'ink for a hat', at: [63, 87], needs: ['item:ink'], gives: ['hat', 'edge/hat'] },
  {
    does: 'the letter that would not come down',
    at: [146, 61],
    needs: ['sent:ori'],
    gives: ['edge/paper'],
  },
  {
    does: 'an umbrella on ground that leaves',
    at: [78, 11],
    needs: ['gear:umbrella'],
    gives: ['edge/sail'],
  },
]
