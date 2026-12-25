export default [
  // The first half of the puzzles, 1 to 8.
  { enters: 'puzzle 1: over the ledge with the string of the balloon in her hands', at: [77, 49] },
  { enters: 'puzzle 2: up to the Row on the pan that weighs what she weighs', at: [70, 36] },
  { enters: 'puzzle 3: let go after thirty squares, and up the shaft to the West End', at: [14, 35] },
  { does: 'puzzle 3: the same', at: [14, 35], gives: ['flung'] },
  { does: 'puzzle 4: SHE, and nothing else', at: [67, 36], gives: ['answered'] },
  { enters: 'puzzle 4: SHE UP at the Row, on the plank to the shelf', at: [68, 26] },
  { enters: 'puzzle 4: SHE UP at the Field, and a step to the Crown', at: [221, 11] },
  {
    enters: 'puzzle 5: KETTLE NOT COME on the line of the Lee, over the gulf in the house',
    at: [156, 41],
  },
  { enters: 'SHE HOLD at Ada, through the gantry and over to the Drawer', at: [102, 26] },
  {
    enters: 'puzzle 6: over the biscuits with a balloon from the Hall mast',
    at: [161, 30],
    needs: ['loading'],
  },
  {
    does: 'puzzle 7: NOT SHE UP, and the ring in the lid',
    at: [176, 39],
    needs: ['loading'],
    gives: ['hatch'],
  },
  { does: 'puzzle 8: SHE NOT WHERE, and past the goose on her knees', at: [227, 33], gives: ['goose'] },
  // The second half, 9 to 15.
  { does: 'puzzle 9: KETTLE NOT UP at the Lee, down onto the stud', at: [92, 55], gives: ['bellrock'] },
  {
    does: 'puzzle 10: SHIP NOT HOLD and SHIP UP, and a look at the ring of her chain',
    at: [236, 51],
    needs: ['gear:handheld'],
    gives: ['untied', 'ship'],
  },
  {
    does: 'puzzle 11: KITE UP at the Crown in a storm, and the end of the line on the lid',
    at: [220, 11],
    needs: ['road/home-thumbnail'],
    gives: ['lid'],
  },
  { does: 'puzzle 12: the bare line of the West End, and patience', at: [24, 32], gives: ['planks'] },
  {
    does: 'puzzle 13: NOT SHE COME at the Crown, and a seat at its window',
    at: [212, 11],
    gives: ['gathered', 'whale'],
  },
  {
    does: 'puzzle 14: SHIP, and a look at the twelve chairs',
    at: [236, 51],
    needs: ['gear:handheld'],
    gives: ['arrival'],
  },
  {
    does: 'puzzle 15: a square of weather in its frame, and its word at the Crown',
    at: [212, 11],
    needs: ['sky:rain'],
    gives: ['weather'],
  },
  { enters: 'KITE UP at the Field, on its tail to Lamp Rock', at: [264, 21] },
  // Whom she has to talk to.
  { does: 'Ada has sewn her a flag', at: [99, 17], needs: ['answered'], gives: ['item:flag'] },
  { does: 'the letter to Ada', at: [99, 17], needs: ['letter:ada'], gives: ['sent:ada'] },
  { does: 'the letter to Bram', at: [162, 21], needs: ['letter:bram'], gives: ['sent:bram'] },
  // The secrets.
  {
    does: 'starlight in Arrivals raises the paper lanterns',
    at: [55, 55],
    needs: ['gear:handheld'],
    gives: ['lantern-stair'],
  },
  { enters: 'over the boards of the lanterns to the nook', at: [47, 46], needs: ['lantern-stair'] },
  { does: 'a seat on the ledge of the Lee', at: [105, 55], gives: ['lantern:harbour'] },
  {
    does: 'the ring before the lamp of Lamp Rock',
    at: [264, 21],
    needs: ['item:lens'],
    gives: ['lens-lamp'],
  },
  {
    enters: 'Marmalade with the orange silk, up to Lamp Rock',
    at: [262, 21],
    needs: ['home:undercroft-3'],
  },
]
