// How long to wait before something that did not arrive is asked for again, in seconds.
const longest = 60
export const pause = (failures) => Math.min(longest, 4 * 2 ** (failures - 1)) * 1000

/**
 * Remembers what has been asked for, so that asking in every frame fetches it once. What failed may be
 * asked for again after a while, and later each time: she only has to be near it still.
 */
export function patience() {
  const asked = new Set()
  const failures = new Map()
  return {
    has: (id) => asked.has(id),
    broken: (id) => failures.has(id),
    add: (id) => void asked.add(id),
    failed(id) {
      const count = (failures.get(id) ?? 0) + 1
      failures.set(id, count)
      setTimeout(() => asked.delete(id), pause(count))
    },
  }
}
