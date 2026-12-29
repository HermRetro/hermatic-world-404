// Audio and movement follow the same type at each end of a passage.
export function passageKind({ mouth }) {
  if (mouth === 'waterfall') return 'waterfall'
  return mouth === 'gate' ? 'door' : 'cave'
}

export function doorKind(place, gate) {
  if (place.front) return 'door'
  if (place.kind) return 'secret'
  return place.id === 'cabin' || place.id === 'observatory' || (place.id === 'mill' && !gate.needs)
    ? 'door'
    : 'cave'
}
