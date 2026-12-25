// The eighth hill. Everything on it is wrong, and she has to put it as it was the first time, from memory. What
// is right again stands in `land.kept.right`, one bit for each thing, so that it stays so in a save.
export const things = { bench: 1, lamp: 2, cup: 4, gate: 8, arrow: 16 }
export const all = 31

export const isRight = (land, name) => !!(land.kept.right & things[name])

/** Whether something that stands there still belongs to the eighth hill while that one is to be put right. */
export const asked = (it) => it.shown === 8 && it.land.kept.hill === 8

const count = (land) => Object.values(things).filter((bit) => land.kept.right & bit).length

/** One thing of the eighth hill is as it was. In every other hill this does nothing. */
export function righted(land, w, name, it) {
  if (land.kept.hill !== 8 || isRight(land, name)) return
  land.kept.right |= things[name]
  w.save()
  // Whatever comes first, the notes climb: one hears and sees how much is still wrong.
  w.play(it, count(land) - 1, { name: 'bell', sound: 'knock', range: 300 })
}

/** And now it is not any more. */
export function unrighted(land, w, name) {
  if (land.kept.hill !== 8 || !isRight(land, name)) return
  land.kept.right &= ~things[name]
  w.save()
}
