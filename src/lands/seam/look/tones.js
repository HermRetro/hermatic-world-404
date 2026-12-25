// The colours of both sides. Sepia is dry, teal is wet; the rock belongs to both and only its edge differs.
export const ink = '#11172f'
export const deep = '#1a1530'
export const wetDeep = '#111a36'

export const wood = {
  dark: '#2a1c2e',
  shade: '#4a2f3a',
  face: '#73463f',
  light: '#a8714f',
  gold: '#d6a066',
  rim: '#ffcc87',
}
export const paper = { shade: '#a08263', face: '#e8cf98', light: '#fff3bb' }
export const spines = ['#9f514b', '#c57351', '#694459', '#4d6a5c', '#8a7a52', '#7d4350', '#5a4a6a']
export const water = ['#0e1530', '#123047', '#17505f', '#1f6f78', '#2f7f97', '#5fb3ae', '#b7e3d0']
export const gravel = ['#41234b', '#694459', '#a4566a', '#d98a86', '#ffc4a8']
export const plaster = ['#3c4660', '#6f7c88', '#a9b5a6', '#e6ddb8']
export const weed = ['#14403f', '#1f6656', '#3f8f6a']

/** Two colours mixed, for shades that belong to both. `part` 0 is the first. */
export function mix(a, b, part) {
  const [m, n] = [a, b].map((one) => parseInt(one.slice(1), 16))
  const of = (shift) => {
    const [u, v] = [(m >> shift) & 255, (n >> shift) & 255]
    return Math.round(u + (v - u) * part) << shift
  }
  return '#' + (of(16) | of(8) | of(0)).toString(16).padStart(6, '0')
}
