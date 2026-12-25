/** Something of the kit that is always there, a sign for example, only while its `when` holds. */
export const only = (thing) => {
  const { kind } = thing
  return {
    ...thing,
    kind: {
      ...kind,
      step: (it, w, dt) => void (w.meets(it) && kind.step?.(it, w, dt)),
      prompt: (it, w) => (w.meets(it) ? (kind.prompt?.(it, w) ?? null) : null),
      paint: (it, b, w, t) => void (w.meets(it) && kind.paint(it, b, w, t)),
    },
  }
}
