// Whatever lies on a part of the country, the platform, the crown of the tree or the hill, goes with it: it is
// there while its piece is beside the train, and nobody finds it below.
const kinds = new Map()

function place(it) {
  it.host ??= it.land.things.find((one) => one.name === it.on)
  it.away = !!it.host.away
  it.x = Math.round(it.host.x) + it.along
  it.y = it.host.y - it.up
}

function kindOf(base) {
  if (kinds.has(base)) return kinds.get(base)
  const only =
    (name, none = undefined) =>
    (it, ...more) =>
      it.away ? none : base[name]?.(it, ...more)
  const kind = {
    ...base,
    always: true,
    step(it, w, dt) {
      place(it)
      if (!it.away) base.step?.(it, w, dt)
    },
  }
  for (const [name, none] of Object.entries({
    prompt: null,
    paint: undefined,
    touch: undefined,
    near: undefined,
  }))
    if (base[name]) kind[name] = only(name, none)
  kinds.set(base, kind)
  return kind
}

/**
 * A thing on the moving part `on`, `along` pixels from its left edge and `up` pixels over its floor.
 * @param {any} thing @param {{ on: string, along: number, up?: number }} place
 */
export const riding = (thing, { on, along, up = 0 }) => ({
  ...thing,
  kind: kindOf(thing.kind),
  on,
  along,
  up,
  free: true,
})
