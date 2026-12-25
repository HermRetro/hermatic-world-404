const R = Math.round

export const slab = (it, ledge = false) => ({
  left: R(it.x) - it.w / 2,
  top: R(it.y) - it.h,
  right: R(it.x) + it.w / 2,
  bottom: R(it.y),
  ledge,
})
