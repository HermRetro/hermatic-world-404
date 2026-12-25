// Dust, sparks, drops, feathers and letters: small things that fly for a moment and touch nothing but
// the `floor` they are told of, where they lie until they are gone.
const most = 220

export function bits() {
  const list = []
  let seed = 90001
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const around = (n) => (chance() * 2 - 1) * n

  /**
   * @param {{ x: number, y: number, vx?: number, vy?: number, spread?: number, wide?: number,
   *   tall?: number, count?: number, life?: number, gravity?: number, drag?: number, size?: number,
   *   floor?: number, colors?: string[], glow?: boolean }} burst
   */
  function puff({
    x,
    y,
    vx = 0,
    vy = -20,
    spread = 24,
    wide = 6,
    tall = 2,
    count = 6,
    life = 0.6,
    gravity = 90,
    drag = 1.5,
    size = 1,
    floor = Infinity,
    colors = ['#ffcc87', '#bf7161'],
    glow = false,
  }) {
    for (let i = 0; i < count && list.length < most; i++)
      list.push({
        x: x + around(wide),
        y: y + around(tall),
        vx: vx + around(spread),
        vy: vy + around(spread),
        left: life * (0.6 + 0.6 * chance()),
        life,
        gravity,
        drag,
        size,
        floor,
        glow,
        color: colors[Math.floor(chance() * colors.length)],
      })
  }

  function step(dt) {
    let kept = 0
    for (const p of list) {
      p.left -= dt
      if (p.left <= 0) continue
      const slow = Math.max(0, 1 - p.drag * dt)
      p.vx *= slow
      p.vy = p.vy * slow + p.gravity * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.y > p.floor - p.size) {
        p.y = p.floor - p.size
        p.vx = p.vy = 0
      }
      list[kept++] = p
    }
    list.length = kept
  }

  function paint(b) {
    for (const p of list) {
      // The last third of a life is one pixel, whatever it was before.
      const size = p.left < p.life * 0.35 ? 1 : p.size
      b.d(p.color, Math.round(p.x), Math.round(p.y), size, size)
    }
  }
  return { list, puff, step, paint }
}
