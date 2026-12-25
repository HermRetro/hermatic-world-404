// Where every land lies. This much is always loaded; the rooms themselves
// arrive when she comes near.
const room = { width: 640, height: 320 }
const land = (id, name, left, top, cols, rows, tint) => ({
  id,
  name,
  tint,
  left,
  top,
  right: left + cols * room.width,
  bottom: top + rows * room.height,
})

export const lands = [land('burrows', 'The Burrows', -3280, 644, 4, 5, '#8c5a5c')]

export const landNamed = (id) => lands.find((one) => one.id === id)
export const landsNear = (x, y, across, along) =>
  lands.filter(
    (one) =>
      one.left < x + across && one.right > x - across && one.top < y + along && one.bottom > y - along,
  )
