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
]
