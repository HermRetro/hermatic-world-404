/** A thing that is only there while `test(w, it)` holds, for kinds that ask nobody themselves. */
export const onlyIf = (test, thing) => {
  const { step, paint, touch, prompt } = thing.kind
  return {
    ...thing,
    kind: {
      ...thing.kind,
      step: (it, w, dt) => test(w, it) && step?.(it, w, dt),
      paint: (it, b, w, t) => test(w, it) && paint(it, b, w, t),
      touch: touch && ((it, w, h) => (test(w, it) ? touch(it, w, h) : undefined)),
      // Whatever has no words to ask with does not answer either.
      prompt: prompt && ((it, w) => (test(w, it) ? prompt(it, w) : null)),
    },
  }
}
