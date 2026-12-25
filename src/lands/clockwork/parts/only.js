/** The same thing, but only while `holds(w, it)`: for parts that know no `when`. */
export function only(thing, holds) {
  const { step, paint } = thing.kind
  return {
    ...thing,
    kind: {
      ...thing.kind,
      step: (it, w, dt) => holds(w, it) && step?.(it, w, dt),
      paint: (it, b, w, t) => holds(w, it) && paint(it, b, w, t),
    },
  }
}
