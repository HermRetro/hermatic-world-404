import { createStory, StoryDataError } from '@hermretro/hermatic-engine/story'
import { tales } from './story/tales.js'

const ids = Object.keys(tales)
const definition = {
  id: 'night-signals',
  items: ids.map((id) => tales[id].item),
  flags: ['home', ...ids.flatMap((id) => [`met-${id}`, `friend-${id}`])],
  locations: ids.map((id) => ({
    id,
    restore: { label: tales[id].repair, consume: { [tales[id].item]: 1 } },
  })),
  actions: [
    ...ids.flatMap((id) => [
      { id: `talk-${id}`, label: 'Talk', set: [`met-${id}`] },
      { id: `friend-${id}`, label: 'Befriend', set: [`friend-${id}`] },
      { id: `gather-${id}`, label: 'Take ' + tales[id].item, give: { [tales[id].item]: 1 } },
    ]),
    {
      id: 'home',
      label: 'Call Pip',
      when: { restored: ids, unless: ['home'] },
      set: ['home', 'met-basin'],
    },
  ],
}

const call = Object.freeze({ type: 'action', id: 'home' })

function readStory(saved) {
  const story = createStory(definition)
  if (saved == null) return story
  try {
    story.load(saved)
  } catch (error) {
    // Loading is atomic. A damaged tale leaves both the fresh story and the host save untouched.
    if (!(error instanceof StoryDataError)) throw error
    return story
  }
  // The engine accepts stacks, but each of these materials exists only once.
  for (const id of ids) {
    if (story.count(tales[id].item) > (story.isRestored(id) ? 0 : 1)) return createStory(definition)
  }
  if (story.hasFlag('home') && (!story.hasFlag('met-basin') || !ids.every(story.isRestored)))
    return createStory(definition)
  return story
}

export function createTales(saved = null) {
  const story = readStory(saved)

  function state(id) {
    const restored = story.isRestored(id)
    return {
      met: story.hasFlag(`met-${id}`),
      gathered: restored || story.count(tales[id]?.item) > 0,
      restored,
      friendly: story.hasFlag(`friend-${id}`),
    }
  }

  function label(id, kind) {
    if (!Object.hasOwn(tales, id)) return ''
    const { gathered, restored, friendly } = state(id)
    const { item, repair } = tales[id]
    switch (kind) {
      case 'talk':
        return id === 'basin' && story.check(call).ok ? 'Call Pip' : 'Talk'
      case 'friend':
        return friendly ? 'Greet' : 'Befriend'
      case 'gather':
        return gathered ? 'Taken' : 'Take ' + item
      case 'repair':
        return restored ? 'Lit' : gathered ? repair : 'Need ' + item
      default:
        return ''
    }
  }

  function talk(id, tale, before) {
    if (id === 'basin' && story.act(call).ok) return 'Twelve lights! Pip, our star, is home!'
    story.act({ type: 'action', id: `talk-${id}` })
    if (story.hasFlag('home')) return tale.home
    if (before.restored) {
      if (id !== 'basin') return tale.thanks
      const lit = ids.filter(story.isRestored).length
      return `${lit}/12 lit. Guide our lost star home!`
    }
    if (before.gathered) return tale.ready
    return before.met ? tale.again : tale.hint
  }

  function act(id, kind) {
    if (!Object.hasOwn(tales, id)) return { event: 'locked', notice: '' }
    const tale = tales[id]
    const before = state(id)
    switch (kind) {
      case 'talk':
        return { event: 'talk', notice: talk(id, tale, before) }
      case 'friend':
        story.act({ type: 'action', id: `friend-${id}` })
        return { event: 'friend', notice: before.friendly ? tale.greet : tale.friend }
      case 'gather':
        if (before.gathered)
          return { event: 'locked', notice: before.restored ? tale.signal : tale.ready }
        story.act({ type: 'action', id: `gather-${id}` })
        return { event: 'gather', notice: tale.found }
      case 'repair':
        if (before.restored) return { event: 'locked', notice: tale.signal }
        if (!story.act({ type: 'restore', id }).ok)
          return { event: 'locked', notice: `Look left for the ${tale.item}.` }
        return {
          event: 'repair',
          notice: story.check(call).ok ? 'All 12 lit! Find the Basin astronomer.' : tale.signal,
        }
      default:
        return { event: 'locked', notice: '' }
    }
  }

  return { save: story.save, state, act, label }
}
