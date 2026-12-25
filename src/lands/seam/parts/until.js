/** A load that is not there any more once a signal of its land is on, because it has become something else. */
export const until = (signal, spec) => ({
  ...spec,
  kind: {
    ...spec.kind,
    start(it, w) {
      spec.kind.start(it, w)
      if (w.on(it.land, signal)) it.gone = true
    },
  },
})
