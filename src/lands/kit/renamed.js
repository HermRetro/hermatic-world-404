/**
 * One name of an option means one thing in every part: `speed` and `pace` are pixels a second, `period` the
 * seconds of one whole move, `brisk` a factor, `seconds` how long something stays on, `style` what it is made
 * of, `look` its shape, `tone` a colour. Whoever still writes a name that meant something else once is told so:
 *
 *   renamed('wheel', options, { speed: 'period' })
 *
 * @param {string} part
 * @param {Record<string, any>} options
 * @param {Record<string, string>} names
 */
export function renamed(part, options, names) {
  for (const [old, now] of Object.entries(names))
    if (options[old] !== undefined) throw Error(`${part}: the option ${old} is called ${now} now`)
}
