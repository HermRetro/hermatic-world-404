// The free camera centers the chosen point. The normal contact sheet uses
// the room's walking anchor or the entire voyage panorama.
export function localFrame(frame, x = frame.x, y = frame.y) {
  return { ...frame, x, y, local: true, panorama: false }
}
