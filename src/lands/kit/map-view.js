// One still painter per paused map or draft. Keep rendering state outside
// the world, so game parts, saves and playtests never acquire camera fields.
export const mapViews = /* @__PURE__ */ new WeakMap()
