// Whoever is at home in the House Between goes along with it wherever it is pulled.
const houseOf = (it) => (it.house ??= it.land.things.find((one) => one.id === it.land.id + '/house'))

function place(it) {
  const house = houseOf(it)
  it.x = it.homeX = Math.round(house.x) + it.aside
  // The boards are one square thick.
  it.y = it.homeY = Math.round(house.y) - 16
}

/** Something that stands `aside` pixels from the middle of the house. */
export const aboard = (thing, aside) => ({
  ...thing,
  aside,
  free: true,
  kind: {
    ...thing.kind,
    always: true,
    step(it, w, dt) {
      place(it)
      thing.kind.step?.(it, w, dt)
      place(it)
    },
    paint(it, b, w, t) {
      place(it)
      thing.kind.paint(it, b, w, t)
    },
  },
})
