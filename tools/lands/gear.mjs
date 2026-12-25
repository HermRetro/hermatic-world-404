// What she can carry on her for good, for every tool that takes `--gear`.

/** Her tools, and what opens the things that the tools do not. */
export const gears = ['handheld', 'cable', 'umbrella']
export const items = ['key', 'fork', 'lens', 'ink', 'flag']
export const everything = [...gears, ...items]

/** The names out of `--gear a,b` or `--gear all`. */
export function gearIn(text = '') {
  const names = text.split(',').filter(Boolean)
  const strange = names.find((name) => name !== 'all' && !everything.includes(name))
  if (strange) throw Error('She cannot carry ' + strange + ', only ' + everything.join(', '))
  return names.includes('all') ? everything : names
}

/** A signal of a land has its own drawer in a save, everything else is in there by its name. */
export const savedAs = (name) => (name.includes(':') ? name : 'on:' + name)
/** The same for the short name that a signal has in its land. */
export const savedIn = (id, name) => savedAs(/[:/]/.test(name) ? name : id + '/' + name)

/** What a save knows them by. */
export const foundOf = (names) => names.map((name) => (items.includes(name) ? 'item:' : 'gear:') + name)
