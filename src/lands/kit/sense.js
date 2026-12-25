/** Which way is down for a body, on the picture: 1, or -1 for whoever has been turned over. */
export const sense = (it) => (it.turned ? -1 : 1)
