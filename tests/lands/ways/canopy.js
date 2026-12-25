// What walking and trying alone never finds out in the trees: see README.md.
export default [
  // A bough throws whoever is left on it.
  { does: 'puzzle 1: jumping off the bough with the boot on it', at: [178, 50], gives: ['nail'] },
  { does: 'puzzle 2: throwing the stone from the tip of the bough', at: [154, 50], gives: ['ledge'] },
  { enters: 'puzzle 2: up to the ledge at the Landing', at: [160, 44] },
  {
    does: 'puzzle 3: sitting still on the bench until eight have come',
    at: [175, 29],
    gives: ['balcony'],
  },
  { enters: 'puzzle 3: up to the balcony', at: [169, 24] },
  { enters: 'puzzle 4: in the cloth of the Pair', at: [80, 27] },
  { enters: 'puzzle 4: in the cloth of the Pair, to the near perch', at: [22, 45] },
  { does: 'puzzle 5: one stone, two boughs, and the box of the queen', at: [60, 35], gives: ['bees'] },
  {
    does: 'puzzle 6: sitting still before the Eye when nothing blows there any more',
    at: [70, 30],
    needs: ['bees'],
    gives: ['shelf'],
  },
  {
    does: 'puzzle 7: bread for the goat up in the apple tree, then sitting still at the tip of the Great Bough',
    at: [122, 11],
    gives: ['umbrella', 'gear:umbrella'],
  },
  { enters: 'puzzle 7: thrown up into the highest nest', at: [131, 8] },
  {
    does: 'puzzle 8: what lay on the bough is thrown off it, one after the other',
    at: [36, 10],
    gives: ['curtain'],
  },
  {
    does: 'puzzle 9: on the scales with the umbrella open, in the draught',
    at: [95, 35],
    needs: ['gear:umbrella'],
    gives: ['finches', 'flap'],
  },
  { enters: "puzzle 9: down the flap into the finches' cellar", at: [96, 42], needs: ['gear:umbrella'] },
  {
    does: 'puzzle 10: once round the street on the wind',
    at: [19, 35],
    needs: ['gear:umbrella', 'curtain'],
    gives: ['round'],
  },
  { does: 'puzzle 11: seven bells in the order of the ladders', at: [40, 35], gives: ['homes'] },
  {
    does: 'puzzle 12: three turns for the lark',
    at: [182, 8],
    needs: ['item:key'],
    gives: ['flown'],
  },
  // Secrets that want a tune, an hour or a mended hole.
  { does: 'secret: the lullaby on the meadow', at: [84, 11], needs: ['tape:lullaby'], gives: ['wing'] },
  {
    does: 'secret: the tune of the pines at the horn flower',
    at: [106, 11],
    needs: ['tape:evergreen'],
    gives: ['flower'],
  },
  {
    does: 'secret: the tune of the ruins among the moths',
    at: [53, 44],
    needs: ['tape:ember'],
    gives: ['moths'],
  },
  {
    does: 'secret: the lens in the ring at dusk, through the mended hole',
    at: [31, 6],
    needs: ['home:burrows-3', 'item:lens'],
    gives: ['beam'],
  },
]
