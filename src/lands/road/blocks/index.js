import { rocks } from './rocks.js'
import { thread } from './thread.js'

// The eight places where the road is shut, each with what opens it and the thread that leads round it.
export const blocks = [thread('rocks'), rocks]
