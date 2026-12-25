/** Whether an hour lies in a stretch of the day, which may go over midnight. */
export const within = (hour, [from, to]) =>
  from <= to ? hour >= from && hour < to : hour >= from || hour < to

/** Keeps the hour and the weather somebody goes by. Out of the window they look once a second. */
export function weathered(it, w) {
  it.hour = w.hour()
  if (it.awake && (w.ticks + it.seed) % 60) return
  it.weather = w.weather()
}
