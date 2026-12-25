import { all } from '../page/elements.js'

/**
 * Where the buttons that can be seen lie over a picture of this size, in its own pixels. They belong to the page,
 * so only the page knows; the desktop player has none.
 */
export function buttonsOver(scene, { W, H }) {
  if (!scene.getBoundingClientRect) return []
  const { left, top, width, height } = scene.getBoundingClientRect()
  const [across, down] = [W / width, H / height]
  return all('.pad button')
    .map((button) => button.getBoundingClientRect())
    .filter((box) => box.width > 0)
    .map((box) => ({
      x: (box.left - left) * across,
      y: (box.top - top) * down,
      w: box.width * across,
      h: box.height * down,
    }))
}
