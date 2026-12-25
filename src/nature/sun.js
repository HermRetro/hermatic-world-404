export const sunsetHour = 17.5

// Where the sun or the moon stands. The opening asks before the sky itself has arrived.
export function bodyAt(hour, { W, y0, sz }, lift = 0) {
  const moon = hour >= 18.9 || hour < 5.15
  const p = moon ? ((hour + 5.1) % 24) / 10.25 : (hour - 5.15) / 13.75
  const altitude = Math.max(0, Math.sin(p * Math.PI))
  return {
    moon,
    x: Math.round(W / 2 + (p - 0.5) * Math.min(W * 0.8, 366)),
    y: Math.round(y0 + sz + 5 - lift * (1 - altitude) - (y0 + sz - 92) * altitude ** 0.41),
    r: moon ? Math.round(sz * 0.72) : sz,
  }
}
