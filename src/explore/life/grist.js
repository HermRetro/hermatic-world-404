// The clutch is up the road at Ash's cart. The millrace under the lake
// offers a second way of getting flour to the bakery.
export const clutch = 'work-sunset-lake-4376'
export const sack = 'grist-sack'
export const batch = 'first-batch'
export const chuteX = 497
export function flourReady(g) {
  return !g.finds.has(batch) && (g.finds.has(sack) || g.finds.has('mill-delivery'))
}

export function gristOffer(g) {
  if (
    g.site.id !== 'sunset-lake' ||
    g.finds.has(sack) ||
    g.finds.has('mill-delivery') ||
    g.finds.has(batch)
  )
    return
  const mill = g.site.buildings.find((h) => h.id === 'mill')
  if (g.hero.ground !== mill.floors[5] || Math.abs(g.hero.x - mill.left - chuteX) > 27) return
  const on = g.finds.has(clutch)
  return { kind: 'grist', name: on ? 'Take flour' : 'Try the chute', at: mill.left + chuteX }
}

// Twin red seams and a sprig of wheat identify this sack on the mill
// platform and later among the flour bins in the bakery.
export function flourBag({ d, line }, x, y) {
  const ink = '#271b30',
    cloth = '#ffd892',
    shade = '#b67552',
    cord = '#ab4740'
  for (let i = 0; i < 27; i++) {
    const width = i < 4 ? 6 - i : i < 7 ? 3 : Math.min(12, i - 3, 35 - i)
    const v = y - 27 + i
    d(ink, x - width - 1, v, 2 * width + 3, 2)
    d(shade, x - width, v, 2 * width + 1)
    d(cloth, x - width + 1, v, Math.max(2, 2 * width - 3))
    if (i >= 10) {
      d(cord, x - width + 2, v, 1)
      d(cord, x + width - 4, v, 1)
    }
  }
  d(cord, x - 5, y - 23, 11, 2)
  d(ink, x - 4, y - 21, 10)
  d(shade, x - 1, y - 12, 1, 9)
  for (let i = 0; i < 3; i++)
    for (const side of [-1, 1]) line(cord, x - 1, y - 6 - i * 3, x - 1 + side * 3, y - 8 - i * 3, 2)
}
