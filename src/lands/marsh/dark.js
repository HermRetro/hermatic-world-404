/** Under the surface it is dim and never black: the deeper, the less is left of the light. */
export const below = (w, h) => Math.max(0, Math.min(0.42, (h.y - 190) / 620))
