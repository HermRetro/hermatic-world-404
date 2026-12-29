// On boards as on land, wet footprints stand in for a visitor who had
// to step away. The pair must be on the same floor as the place it keeps.
export function marked(w,x,y,radius=24) {
  const print=w.gear.tools.pocket.print
  return print && Math.abs(print.x-x)<radius && Math.abs(print.y-y)<10
}
