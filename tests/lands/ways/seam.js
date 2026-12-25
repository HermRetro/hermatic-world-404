// What walking and trying alone never finds out in the Seam: see README.md. The line and the sea of the Hem move
// here, and whatever crosses the line is a fish.
export default [
  // ---- puzzles 1 to 6
  {
    does: 'puzzle 2: BALLOONS goes up as a fish and is a book again at the owl',
    at: [88, 37],
    gives: ['card'],
  },
  { does: 'puzzle 3: holding on to the footstool through the river', at: [94, 37], gives: ['pin2'] },
  {
    does: 'puzzle 4: MOTHS goes to the light in the cave',
    at: [128, 34],
    needs: ['pin2'],
    gives: ['cage'],
  },
  { does: 'puzzle 4: the pin behind the cage', at: [152, 28], needs: ['cage'], gives: ['pin3'] },
  { does: 'puzzle 5: the turtle tows the line', at: [78, 37], needs: ['card'], gives: ['fire-door'] },
  { does: 'puzzle 6: POTATOES in the pan', at: [20, 57], needs: ['fire-door'], gives: ['niche'] },
  { does: 'HERMITS moves in with the great square', at: [24, 57], needs: ['card'], gives: ['moved'] },
]
