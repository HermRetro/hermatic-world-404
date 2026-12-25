// What stands in a storey of the tower goes where the storey goes, also while nobody is near.

const homes = { belfry: [26, 13], supper: [26, 26], workshop: [26, 36] }

/** Fields for a thing that stands in a storey, on a square of its map, `dx` and `dy` pixels aside. */
export const inTower = (name, col, row, { dx = 0, dy = 0 } = {}) => ({
  free: true,
  carriedBy: name,
  x: 7600 + 16 * (homes[name][0] + col + 0.5) + dx,
  y: 1284 + 16 * (homes[name][1] + row + 1) + dy,
  settle() {
    this.carrier ??= this.land.things.find((one) => one.name === name)
    const { x, y, w, h } = this.carrier
    this.x = Math.round(x) - w / 2 + 16 * (col + 0.5) + dx
    this.y = Math.round(y) - h + 16 * (row + 1) + dy
  },
})
