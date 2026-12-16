const provinces = {
  coast: 'coast',
  shore: 'coast',
  drowned: 'coast',
  basin: 'coast',
  rail: 'highlands',
  frost: 'highlands',
  cloud: 'highlands',
  glass: 'highlands',
  amber: 'valleys',
  ember: 'valleys',
  root: 'valleys',
  silent: 'valleys',
}

export const province = (id) =>
  typeof id === 'string' && Object.hasOwn(provinces, id) ? provinces[id] : 'coast'

export const districts = [
  { id: 'west', start: -2640, end: -610 },
  { id: 'lake', start: 1016, end: 2256 },
  { id: 'east', start: 2256, end: 6160 },
  { id: 'north', start: 6160, end: 9681 },
]
