import { picture } from '../lands/picture.mjs'
import { sheetOf, solid, water, ledge, climb } from '../../src/lands/kit/tiles.js'
import { floorAt, left, right } from '../../src/trails/atlas.js'

// The shared coordinate plane, with the road and the other scene families in
// the key. This is also available on a machine with no browser installed.
export function overview(lands, areas) {
  const out = picture(1060, 390)
  const minX = Math.min(...lands.map((a) => a.bounds.left))
  const minY = Math.min(...lands.map((a) => a.bounds.top))
  const maxX = Math.max(...lands.map((a) => a.bounds.right))
  const maxY = Math.max(...lands.map((a) => a.bounds.bottom))
  const x = (v) => Math.round(16 + (1028 * (v - minX)) / (maxX - minX))
  const y = (v) => Math.round(22 + (284 * (v - minY)) / (maxY - minY))
  for (const area of lands) {
    const { left, top, right, bottom } = area.bounds
    const { bits, cols, rows } = sheetOf(area.def.rooms, area.id).pages.get('now')
    const width = x(right) - x(left),
      height = y(bottom) - y(top)
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) {
        const b = bits[Math.floor((j * rows) / height) * cols + Math.floor((i * cols) / width)]
        out.d(
          b & solid ? area.tint : b & water ? '#3582c4' : b & (ledge | climb) ? '#ffce80' : '#182040',
          x(left) + i,
          y(top) + j,
        )
      }
    out.frame('#89b7b9', x(left), y(top), width, height)
  }
  for (let i = left; i < right; i += 16) out.d('#ffce80', x(i), y(floorAt(i)), 2, 2)
  for (const [i, area] of lands.entries()) {
    const { left, top, right, bottom } = area.bounds
    const label = i + 1 + ' ' + area.id
    out.text(label, x((left + right) / 2) - label.length * 3, y((top + bottom) / 2) - 4, {
      on: '#11172f',
    })
  }
  for (const [i, area] of areas.entries()) {
    const label = lands.length + i + 1 + ' ' + area.name
    out.text(label, 16 + i * Math.floor(1028 / areas.length), 332, { scale: 2, color: '#ffce80' })
    out.text(area.views.length + ' views', 16 + i * Math.floor(1028 / areas.length), 356)
  }
  return out.png()
}
