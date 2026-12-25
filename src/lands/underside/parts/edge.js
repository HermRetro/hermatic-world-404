/**
 * The height at which hills end near `x, y`: `way` is 1 for a floor and -1 for what one hangs from. Null where
 * there is none, or where it is no hill.
 */
export function edgeAt(plane, x, y, way, stuffs = [1]) {
  for (let n = 0; n < 52; n++) {
    // A step up first, then down, and so outwards.
    const v = y + (n % 2 ? 1 : -1) * Math.ceil(n / 2)
    const [open, rock] = way > 0 ? [v - 1, v] : [v, v - 1]
    if (plane.filled(x, rock, rock + 1) && !plane.filled(x, open, open + 1))
      return stuffs.includes(plane.stuffAt(x, rock + way * 3)) ? v : null
  }
  return null
}
