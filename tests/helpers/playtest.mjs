import test from 'node:test'

// A file can check a single room and also walk the whole land. Only the Actions
// runner opts out of the latter, so npm test and direct node --test runs stay complete.
export const playtest = process.env.WORLD_404_CHECKS === '1' ? test.skip : test
