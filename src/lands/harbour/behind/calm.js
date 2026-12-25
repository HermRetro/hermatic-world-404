// Something large behind the clouds is only large while there is nothing else. Whoever is one says so in every step,
// and nobody of them begins sooner than this many seconds after another has gone.
const silence = 45

/** Something large is to be seen now. */
export const seen = (land, w) => (land.state.wonder = w.time)
/** Whether it has been quiet long enough for the next one. */
export const calm = (land, w) => {
  const { wonder } = land.state
  return wonder === undefined || w.time < wonder || w.time - wonder > silence
}
/** The same as a condition for those who come by themselves, with others of its own. */
export const quietly =
  (also = (_w, _land) => true) =>
  (w, it) =>
    calm(it.land, w) && also(w, it.land)
