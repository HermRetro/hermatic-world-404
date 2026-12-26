// Every place that somebody has to open first, as the squares she would stand in: left, top, right, bottom.
export const shut = {
  "Hare's Door, behind the stout rabbit or up the chute": [1, 10, 39, 14],
  'the shaft and the gallery under Mole End, behind the bar of the hatch or up with the foreman': [
    135, 16, 152, 27,
  ],
  'the deep store, behind the drawers': [1, 30, 4, 31],
  'the museum, behind the bar': [1, 43, 35, 53],
  'the back rooms and the archive': [2, 65, 37, 69],
  'the larder, behind the root gate': [42, 66, 54, 67],
  'the shelf over the basin, until there is water': [64, 67, 69, 67],
  'the room behind the moths': [116, 48, 121, 48],
  'the ledge to the flap, up the shy caps': [151, 37, 158, 44],
  'the pantry, behind a wall today': [121, 63, 130, 64],
  'the chair over the shaft, for the umbrella': [151, 69, 157, 69],
  'the squashed root': [4, 74, 9, 75],
  'the laundry crack': [159, 91, 159, 91],
}
// The ends of his chest lie on the rock there, and she stands on him.
const under = ['35,89', '43,89']
export const within = ([l, t, r, b], c, line) => c >= l && c <= r && line >= t && line <= b
/** Which of the shut places nobody got to, and what else was not reached. */
export function unreached({ goal, reached, brushed }) {
  const names = new Set()
  const others = []
  for (let i = 0; i < goal.length; i++) {
    const [c, r] = [i % 160, Math.floor(i / 160)]
    // The last row is the fall under the boards: there the land below has her already.
    if (!goal[i] || reached[i] || brushed[i] || r === 99) continue
    const name = Object.keys(shut).find((one) => within(shut[one], c, r))
    if (name) names.add(name)
    else if (!under.includes(c + ',' + r)) others.push(c + ',' + r)
  }
  return { names: [...names], others }
}
// Under the boards of the drop begins the land below. Where the tub hangs once it is up there is nothing without
// it, and she stands on the floor of the works again.
const tub = 27 * 160 + 135
export const fallen = (lost) =>
  lost.map(({ i }) => i).filter((i) => Math.floor(i / 160) < 92 && i !== tub)

// She has a good deal to try here. If the time ran out, a room that was not reached would mean nothing.
export const seconds = 900
