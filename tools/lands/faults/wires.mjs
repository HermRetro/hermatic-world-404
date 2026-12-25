// Signals that somebody waits for and nobody sets, and the other way round.
import { thingsOf } from '../read.mjs'
import { signalsOf } from '../specs.mjs'

export function signals(def, source, others, tell) {
  const own = signalsOf(def, source)
  const all = others.map((one) => signalsOf(one.def, one.source))
  const short = (name) => (name.startsWith(def.id + '/') ? name.slice(def.id.length + 1) : name)
  const say = (grave, found, text) =>
    tell.room('signal', grave, found?.plan, ...(found?.at ?? [0, 0]), text)
  for (const [name, found] of own.waits) {
    if ([own, ...all].some((one) => one.sets.has(name) || one.maySet(name))) continue
    const there = [def, ...others.map((one) => one.def)].some((one) => name.startsWith(one.id + '/'))
    const text = 'something waits for the signal ' + short(name) + ', but nothing ever sets it'
    say(there, found, there ? text : text + ' yet (that land is not written)')
  }
  for (const [name, found] of own.sets)
    if (![own, ...all].some((one) => one.waits.has(name) || one.mayWait(name)))
      say(false, found, 'the signal ' + short(name) + ' is set, but nothing waits for it')
}

const waitable = (when) =>
  (typeof when === 'string' && when.replace('!', '') !== '') ||
  typeof when === 'function' ||
  (Array.isArray(when) && when.every(waitable))

/** Whatever a thing or somebody's next sentence waits for has to be something the world can ask for. */
export function whens(def, tell) {
  for (const { spec, plan, at } of thingsOf(def))
    for (const one of [spec, ...[spec?.says ?? []].flat()]) {
      const when = one?.when
      if (when === undefined || waitable(when)) continue
      const said = typeof when === 'object' ? JSON.stringify(when) : "'" + when + "'"
      const text = 'waits for ' + said + ': `when` is a signal, a list of them or a function (w, it)'
      tell.room(
        'when',
        true,
        plan,
        ...(at ?? [0, 0]),
        (spec.id ? 'the thing ' + spec.id + ' ' : '') + text,
      )
    }
}
