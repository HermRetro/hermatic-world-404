// The far things are pale, the near ones dark: that gap keeps a background
// behind her, however much goes on in it. Every air has three distances.
// `back` is the emptiness itself, `body` and `shade` are what stands in it,
// `rim` is a lit edge, `mist` lies low between things.
const air = (far, mid, near, lamp) => {
  const distance = ([back, body, shade, rim, mist]) => ({ back, body, shade, rim, mist, lamp })
  return { far: distance(far), mid: distance(mid), near: distance(near) }
}

/** Ready colours for layers: `airs.deep.far`, `airs.deep.mid`, `airs.deep.near` and so on. */
export const airs = {
  /** Blue caves with water somewhere below. */
  deep: air(
    ['#26345f', '#202c54', '#1b264a', '#34487a', '#2b4870'],
    ['#202c54', '#19234a', '#151d3e', '#2f4070', '#203a60'],
    ['#19234a', '#131a38', '#10152e', '#2b3660', '#182b4c'],
    '#ffcc87',
  ),
  /** Violet halls, the last light of a day. */
  dusk: air(
    ['#3d3759', '#342f51', '#2b2847', '#524a70', '#473e62'],
    ['#342f51', '#272544', '#20203c', '#463e62', '#352f51'],
    ['#272544', '#1b1c39', '#151730', '#3b3354', '#272442'],
    '#ffcc87',
  ),
  /** Rust, brick and warm smoke. */
  ember: air(
    ['#4d3150', '#432b49', '#382541', '#714659', '#5d3a55'],
    ['#432b49', '#30213b', '#271c35', '#5c384c', '#432b45'],
    ['#30213b', '#20192f', '#181528', '#4b2e42', '#30203a'],
    '#ffb978',
  ),
  /** Green-blue wood and old water. */
  moss: air(
    ['#244b5d', '#1f4053', '#1a3549', '#337079', '#2f6470'],
    ['#1f4053', '#182c43', '#14233b', '#2a5865', '#214857'],
    ['#182c43', '#111c35', '#0f172e', '#244a57', '#17303f'],
    '#fff3bb',
  ),
  /** Cold open air above the weather. */
  high: air(
    ['#53628f', '#47557f', '#3d4870', '#7e8bb3', '#6a78a3'],
    ['#47557f', '#333d66', '#2a3359', '#626f9b', '#4c5a86'],
    ['#333d66', '#20274b', '#191f3f', '#47527d', '#333e66'],
    '#ffcc87',
  ),
}
