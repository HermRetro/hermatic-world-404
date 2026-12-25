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

/** What a save knows them by. */
export const foundOf = (names) => names.map((name) => (items.includes(name) ? 'item:' : 'gear:') + name)
