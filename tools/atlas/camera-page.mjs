// The game chooses its projection from its viewport. With border-box the
// browser's default iframe border would turn a 640×320 room into 636×316.
export function cameraPage() {
  const page = document.createElement('iframe')
  page.width = '640'
  page.height = '320'
  page.tabIndex = -1
  page.setAttribute('aria-hidden', 'true')
  page.style.cssText = 'border:0;position:fixed;left:-3000px;top:0;visibility:hidden;pointer-events:none'
  return page
}
