// Audio and movement follow the same type at each end of a passage.
export function passageKind(site) {
  if (site.key === 'main:14') return 'waterfall'
  if (site.key === 'main:35') return 'door'
  return 'cave'
}

export function doorKind(place, gate) {
  if (place.kind) return 'secret'
  return place.id === 'cabin' || place.id === 'observatory' || (place.id === 'mill' && !gate.needs)
    ? 'door'
    : 'cave'
}
