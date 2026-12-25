// What is printed on the wallpaper of each house. Whoever lived there chose it, and it turned with the wall: `#` is
// the light tone, `o` the dark one, the last line is the one nearer the floor.
const cut = (text) => text.trim().split('\n').map((row) => row.trim()) // prettier-ignore

export const prints = {
  // Number 3, who kept everything as it was: lozenges.
  lozenge: cut(`
    ....#....
    ...###...
    ..##.##..
    .##...##.
    ..##.##..
    ...###...
    ....#....`),
  // Number 11: umbrellas.
  umbrella: cut(`
    .....#.....
    ...#####...
    .####o####.
    ####ooo####
    #.o..o..o.#
    .....o.....
    .....o.....
    ...o.o.....
    ...ooo.....`),
  // The post office: envelopes with their seal.
  envelope: cut(`
    ###########
    #o.......o#
    #.o.....o.#
    #..o...o..#
    #...o#o...#
    #....#....#
    ###########`),
  // The school: a cap, an apple, a cap.
  apple: cut(`
    .....o....
    ....o.##..
    ..####.#..
    .########.
    .###o####.
    .########.
    ..######..
    ...#..#...`),
  // The inn: hops and a jug.
  jug: cut(`
    ..#####...
    ..#ooo##..
    ..#####.#.
    ..#####.#.
    ..#######.
    ..#####...
    .#######..`),
  // Number 9: sprigs of thyme.
  sprig: cut(`
    ....#....
    ..#.o.#..
    ...#o#...
    .#..o..#.
    ..#.o.#..
    ...#o#...
    ....o....
    ....o....`),
  // Number 4: small stars.
  star: cut(`
    ...#...
    ...#...
    .##o##.
    ...#...
    ...#...`),
  // The lamp shop: moths.
  moth: cut(`
    .#.......#.
    ###..o..###
    ####.o.####
    .###ooo###.
    ...#ooo#...
    ..##.o.##..
    ..#.....#..`),
  // The small room: headphones, if one knows.
  ears: cut(`
    ...###...
    ..#...#..
    .#.....#.
    .#.....#.
    ##.....##
    ##.....##`),
}

/** The sign of a print at a place on the wall: `along` the floor of the house and `up` from it. */
export function printed(print, along, up, everyU = 24, everyV = 28) {
  const n = Math.floor(along / everyU)
  const v = (((up + (n % 2 ? everyV >> 1 : 0)) % everyV) + everyV) % everyV
  const row = print[print.length - 1 - (v - ((everyV - print.length) >> 1))]
  return row?.[along - n * everyU - ((everyU - row.length) >> 1)] ?? '.'
}
