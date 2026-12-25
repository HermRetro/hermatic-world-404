// Signals that somebody waits for and nobody sets, and the other way round.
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
