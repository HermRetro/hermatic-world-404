const asks = ['step', 'hear', 'box', 'prompt', 'wants', 'mark', 'light', 'touch']
const drawn = ['paint', 'near']

/**
 * A thing that is there only while its `when` holds: before that nobody sees it, stands on it or can use it.
 * Many parts of the kit see to that themselves; this is for those that do not.
 */
export function only(thing) {
  const { kind } = thing
  const shown = asks.filter((name) => kind[name])
  const asked =
    (name) =>
    (it, w, ...more) =>
      w.meets(it) ? kind[name](it, w, ...more) : null
  return {
    ...thing,
    kind: {
      ...kind,
      ...Object.fromEntries(shown.map((name) => [name, asked(name)])),
      ...Object.fromEntries(
        drawn
          .filter((name) => kind[name])
          .map((name) => [name, (it, b, w, t) => void (w.meets(it) && kind[name](it, b, w, t))]),
      ),
    },
  }
}
