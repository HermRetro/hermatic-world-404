// A scene's bearing comes from the same map as its prompt. Include the
// overhang on both sides so a stone or branch can straddle cached pages.
export function scenes(sites, artists) {
  const actors = sites.map(({ id, x }) => ({ id, x, ...artists[id] }))
  return (b, f) => {
    for (const { id, x, radius, draw } of actors) {
      if (x + radius < f.left || x - radius >= f.right) continue
      const y = f.ground(x)
      if (y + 60 < f.top || y - 200 > f.bottom) continue
      draw(b, f, x, y, f.layer === 'live' && f.done(id))
    }
  }
}
