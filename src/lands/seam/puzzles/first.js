import { drawn } from '../../kit/text/pages.js'
import { reflection } from '../parts/reflection.js'
import { noses } from '../parts/noses.js'
import drawings from '../drawings.js'
import { papers as words } from '../texts.js'
import { cage } from './cage.js'
import { hem } from './hem.js'
import { overdue } from './overdue.js'
import { stream } from './stream.js'
import { thread } from './thread.js'

// Puzzles 1 to 6. The first needs nothing but the sea, the line and a fish that looks at the gallery.
const papers = drawn(words, drawings)

export const first = [noses(), reflection(), overdue(papers), stream, cage, thread, hem]
