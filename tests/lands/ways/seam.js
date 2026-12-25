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
  // ---- puzzles 7 to 11
  {
    does: 'puzzle 7: the paperweight, with the lid at its third notch',
    at: [53, 34],
    gives: ['castle'],
  },
  {
    does: 'puzzle 7: WHALES to the cat, once it can be had from the attic',
    at: [53, 34],
    needs: ['castle', 'pin3'],
    gives: ['whale'],
  },
  {
    does: 'puzzle 8: a pebble into the chimney of the small library',
    at: [52, 33],
    needs: ['pin1'],
    gives: ['hearth'],
  },
  {
    does: 'puzzle 9: five volumes in the case',
    at: [143, 51],
    needs: ['hearth', 'pin3', 'niche', 'card'],
    gives: ['between'],
  },
  {
    does: 'puzzle 9: Volume Two from the owl of the sea',
    at: [117, 30],
    needs: ['ticket'],
    gives: ['whale-two'],
  },
  {
    does: 'puzzle 11: the amethyst for the shell',
    at: [162, 4],
    needs: ['gear:handheld'],
    gives: ['rim'],
  },
  // ---- what the line has to be led for. It stands still for whoever only walks and tries; she takes it along by
  // its pull, brings the sea to the first pin and swims up in it to the west gallery. All of this is played with
  // keys in tests/lands/seam-life.test.mjs, seam.test.mjs and seam-puzzles-1.test.mjs. None of these is open from
  // outside: each needs something she only has once she has been in the hall, at the least the cord of its lamp.
  {
    enters: 'out of the sea to the hall, and with the line back up to the lift',
    at: [66, 37],
    needs: ['seam/night'],
  },
  { enters: 'down the well and out of the bottom of the sea', at: [23, 57], needs: ['seam/night'] },
  {
    enters: 'up the stair, whose gate lifts from below for everybody',
    at: [74, 40],
    needs: ['seam/night'],
  },
  {
    enters: 'out of the sea into the cage, once the line stands beside it',
    at: [152, 28],
    needs: ['seam/cage'],
  },
  {
    enters: 'the tunnel, once the sea has gone from it',
    at: [136, 54],
    needs: ['seam/pin2', 'seam/fire-door'],
  },
  {
    enters: 'to the case, from the stone below it',
    at: [143, 51],
    needs: ['seam/pin2', 'seam/fire-door'],
  },
  { enters: 'the Bottom, when it is dry', at: [172, 57], needs: ['seam/pin3'] },
  { does: 'the first pin, from the sea', at: [66, 37], gives: ['pin1'] },
  // ---- what there is to find
  { does: 'sits with seam-1 beside the desk', at: [60, 37], needs: ['moved'], gives: ['square:seam-1'] },
  {
    does: 'takes seam-1 up the winding stair to its gap',
    at: [58, 28],
    needs: ['square:seam-1'],
    gives: ['home:seam-1'],
  },
  { does: 'sits at the line in the gallery until seam-2 comes', at: [94, 17], gives: ['square:seam-2'] },
  { does: 'opens the cabinet when it is dry', at: [125, 34], needs: ['pin2'], gives: ['page:kit-8'] },
  {
    does: 'walks onto the great square that the whale has laid bare',
    at: [172, 57],
    needs: ['whale'],
    gives: ['great square:seam'],
  },
  { does: 'finds the sign under the gravel', at: [172, 57], needs: ['whale'], gives: ['odd:seam'] },
  {
    does: 'holds the handheld where the two halves of the corner meet',
    at: [70, 37],
    needs: ['gear:handheld'],
    gives: ['girl:seam'],
  },
]
