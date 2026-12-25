import { garments } from './wardrobe.js'

/** The same pose with a land's garment over it. */
export const dressed = (pose, wears) => (garments.includes(wears) ? { ...pose, wears } : pose)
