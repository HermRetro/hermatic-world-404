// The size of the picture in its own pixels, for whatever window it is shown in.
export function layoutFor({ clientWidth, clientHeight }) {
  const ratio = clientWidth / clientHeight
  const phone = ratio < 1
  const H = phone ? 370 : 320
  const W = Math.max(142, Math.min(1560, Math.round(H * ratio)))
  // The line where the water meets the sky, and how large the sun stands above it.
  return { W, H, phone, y0: Math.round(H * 0.7), sz: Math.round(H * (phone ? 0.106 : 0.146)) }
}
