/** Which way she is told to go: -1 left, 1 right, 0 for neither or both. */
export const wayOf = (input) => Number(!!input.right) - Number(!!input.left)
