// Five seconds for a call and its answer. Pip repeats the keepers' two
// short flashes and a long one during the pause in the lighthouse beam.
export function flash(t, answer = false) {
  const beat = (t % 5) - (answer ? 2.5 : 0)
  return (beat >= 0 && beat < 0.31) || (beat >= 0.64 && beat < 0.95) || (beat >= 1.28 && beat < 2.21)
}
