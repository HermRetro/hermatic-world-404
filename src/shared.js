// The desktop host binds its own offscreen layers before the scene imports.
// Browser and editor instances continue to use the page's real elements.
let layers
export function bindLayers(nodes) {
  layers = nodes
}
export const $ = (s) => (layers ? layers[s] : document.querySelector(s)),
  all = (s) => [...document.querySelectorAll(s)]
export const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)') ?? {
  matches: false,
  addEventListener() {},
}
