// Ground is painted a pixel at a time into plain memory and handed to a canvas
// once. Colours are packed the way image data stores them.
export function tint(hex, alpha = 255) {
  const n = parseInt(hex.slice(1, 7), 16)
  return ((alpha << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0
}

/**
 * The brush of a canvas that is handed its pixels. It asks for one in ordinary memory: Safari loses now and then
 * what it was handed in the memory of the graphics card, and a whole piece of ground stays open.
 */
export const plain = (image) => image.getContext('2d', { willReadFrequently: true })

// The same speck of dust is always in the same place.
export function speck(x, y, salt = 0) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(salt, 1274126177)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

const fade = (u) => u * u * (3 - 2 * u)
/** Soft noise between 0 and 1, one hill per whole number. */
export function drift(x, y, salt = 0) {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const u = fade(x - i)
  const v = fade(y - j)
  const a = speck(i, j, salt)
  const b = speck(i + 1, j, salt)
  const c = speck(i, j + 1, salt)
  const d = speck(i + 1, j + 1, salt)
  return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v
}
