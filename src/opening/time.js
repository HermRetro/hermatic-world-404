import { clamp, ease } from '@hermretro/hermatic-engine/core/math'

export const between = (t, from, to) => ease(clamp((t - from) / (to - from), 0, 1))

// Seconds on screen, time in the drawing, speed through that mark. Keep the stones
// quick and give the light longer to cross the sky and pick out the shore.
const marks = [
  [0, 0, 0.96],
  [1.7, 1.46, 0.69],
  [2.16, 1.72, 0.61],
  [3.03, 2.35, 0.68],
  [4.25, 3.09, 0.61],
  [6.25, 4.54, 0.79],
  [6.98, 5.22, 0.87],
  [7.68, 5.73, 0.78],
  [8, 6, 0.9],
]
export const duration = marks.at(-1)[0]

// Cubic Hermite interpolation keeps the speed continuous at each mark.
export function drawingTime(seconds) {
  if (seconds <= 0) return 0
  if (seconds >= duration) return marks.at(-1)[1]
  const i = marks.findIndex(([at]) => seconds <= at)
  const [a, from, into] = marks[i - 1]
  const [b, to, out] = marks[i]
  const u = (seconds - a) / (b - a)
  const v = 1 - u
  return from + (to - from) * ease(u) + (b - a) * u * v * (into * v - out * u)
}
