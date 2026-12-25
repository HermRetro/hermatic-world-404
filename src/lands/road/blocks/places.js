// The eight places where the old road is shut until she has been on the other side, from west to east.
//
//   left, right  what of the road is shut
//   far          the save key of the first place behind it. Whoever has seen it in an older game has been there
//   round        where Nell's red thread leads: from the wrong side of it to the mouth of the way round
//
// Only numbers, because the save and the map ask for them as well.
export const places = {
  sequoia: { left: -2007, right: -1887, far: -19, round: [-1887, -1595] },
  brambles: { left: -1250, right: -1150, far: -12, round: [-1150, -825] },
  rocks: { left: 1430, right: 1560, far: 14, round: [1430, 1375] },
  toll: { left: 2384, right: 2416, far: 22, round: [2384, 2145] },
  curtain: { left: 3966, right: 4014, far: 36, round: [3966, 3575] },
  thorns: { left: 5398, right: 5462, far: 50, round: [5398, 4675] },
  snow: { left: 6760, right: 6850, far: 62, round: [6760, 6435] },
  ice: { left: 8147, right: 8243, far: 75, round: [8147, 7755] },
}

/** The rides that would carry her past two of them at once, by the signal that sets them free. */
export const rides = { sled: -19, cart: 57 }
