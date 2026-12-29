// Still's towers, clocks, reels and photographs share one length of film.
// The reels slow to a stop at either end before reversing direction.
export const exposure = (t) => 20 - 20 * Math.cos((t * Math.PI) / 17)
