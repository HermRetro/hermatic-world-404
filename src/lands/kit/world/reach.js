// What is awake: everything within about a screen and a half of her. The rest
// waits, and what nobody looks at goes back to where it was.
const near = { x: 900, y: 620 }

const gapTo = (it, h) => {
  const x = Math.max(0, Math.abs(it.x - h.x) - it.w / 2)
  const above = it.y - it.h
  const y = h.y < above ? above - h.y : h.y - 34 > it.y ? h.y - 34 - it.y : 0
  return Math.hypot(x, y)
}

/** What is near her, and what of it answers. */
export function reach(w) {
  // What keeps her company is awake wherever she goes, however far its own land lies.
  w.company = new Set()

  /** Wakes what is near and lets the rest sleep. */
  w.waken = (h) => {
    w.awake.length = 0
    w.pools.length = 0
    for (const land of w.lands.values()) {
      // The rides of a land may reach far out of it.
      const { left, top, right, bottom } = land.around ?? land
      if (h.x < left - near.x || h.x > right + near.x || h.y < top - near.y || h.y > bottom + near.y)
        continue
      for (const it of land.things) {
        if (it.gone) continue
        const close = Math.abs(it.x - h.x) < near.x && Math.abs(it.y - h.y) < near.y
        if (!close && !it.kind.always && w.carried !== it) {
          it.asleep++
          continue
        }
        // Whatever was moved and left behind finds its way home meanwhile.
        if (it.asleep > 240 && it.kind.returns && !w.kept(it)) w.begin(it)
        it.asleep = 0
        w.awake.push(it)
        const side = it.kind.pool && w.sideOf(it)
        if (!side) continue
        const era = side === 'both' ? undefined : side
        for (const pool of w.poolsOf(it)) w.pools.push(Object.assign(pool, { thing: it, era }))
      }
    }
    for (const it of w.company) {
      it.asleep = 0
      if (!it.gone && !w.awake.includes(it)) w.awake.push(it)
    }
  }

  /** Collects everything that can carry or stop her and may move. */
  w.gather = () => {
    w.boxes.length = 0
    w.floors.length = 0
    for (const it of w.awake) {
      if (it === w.carried) continue
      const side = (it.kind.floor || it.kind.box) && w.sideOf(it)
      if (!side) continue
      if (it.kind.floor) w.floors.push(it)
      const box = it.kind.box?.(it, w)
      if (!box) continue
      const era = side === 'both' ? undefined : side
      for (const one of [box].flat()) w.boxes.push({ ...one, thing: it, era })
    }
  }

  /** The nearest thing that answers E right now. */
  w.target = (h) => {
    let best = null
    let gap = Infinity
    if (h.hold || h.ride) return null
    for (const it of w.awake) {
      if (!it.kind.use || !w.here(it)) continue
      const reach = it.reach ?? it.kind.reach ?? 14
      let away = gapTo(it, h)
      if (away > reach) continue
      // With full hands only what takes the load answers.
      const label = w.carried
        ? it.kind.wants?.(it, w, w.carried)
        : it.kind.prompt
          ? it.kind.prompt(it, w)
          : 'Use'
      if (!label) continue
      // Prefer what she is looking at.
      if ((it.x - h.x) * h.dir < -4) away += 6
      // A ride that was just loaded answers before its load does.
      away -= it.kind.first?.(it, w) ?? 0
      if (away < gap) {
        gap = away
        best = { it, label }
      }
    }
    return best
  }

  w.operate = (it) => {
    w.event = it.kind.use(it, w, w.hero) ?? w.event ?? 'operate'
    return w.event
  }

  w.touching = (it, h, margin = 0) =>
    Math.abs(it.x - h.x) < it.w / 2 + 6 + margin &&
    h.y > it.y - it.h - margin &&
    h.y - (h.low ? 20 : 34) < it.y + margin
}
