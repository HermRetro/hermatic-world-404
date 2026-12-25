import { ink } from './brush.js'

// The clocks share the world's minute, including the jump when she sleeps.
// Their pendulums and clappers follow animation time instead.
export function clockHands({ line }, x, y, time, { short, long, weight = 2, thin = 2, minute = ink }) {
  const angle = (Math.floor((time ?? 12) * 60) * Math.PI) / 30
  function hand(a, r, w, color) {
    const u = x - Math.floor(w / 2)
    const v = y - Math.floor(w / 2)
    line(color, u, v, u + r * Math.sin(a), v - r * Math.cos(a), w)
  }
  hand(angle / 12, short, weight, ink)
  hand(angle, long, thin, minute)
}
