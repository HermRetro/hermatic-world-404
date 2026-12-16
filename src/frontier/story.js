import { createStory, StoryDataError } from '@hermretro/hermatic-engine/story'
import { tales } from './story/tales.js'

const ids = Object.keys(tales)
const definition = {
  id: 'night-signals',
  items: ids.map((id) => tales[id].item),
  // Version one journals may still contain these retired flags. Validate
  // them on the way in, then omit them from the physical world state.
  flags: ['home', ...ids.flatMap((id) => [`met-${id}`, `friend-${id}`])],
  locations: ids.map((id) => ({
    id,
    restore: { label: tales[id].repair, consume: { [tales[id].item]: 1 } },
  })),
  actions: ids.map((id) => ({
    id: `gather-${id}`,
    label: 'Take ' + tales[id].item,
    give: { [tales[id].item]: 1 },
  })),
}

function readStory(saved, hasStar) {
  const story = createStory(definition)
  if (saved == null) return story
  try {
    story.load(saved)
  } catch (error) {
    if (!(error instanceof StoryDataError)) throw error
    return story
  }

  // Old lamps could be lit without their constellations. Give back that
  // lamp's material instead of discarding progress or crediting a false win.
  const clean = story.save()
  clean.flags = []
  clean.restored = clean.restored.filter(hasStar)
  clean.items = {}
  for (const id of ids) {
    const item = tales[id].item
    const restored = story.isRestored(id)
    if (story.count(item) > (restored ? 0 : 1)) return createStory(definition)
    if ((restored && !hasStar(id)) || story.count(item)) clean.items[item] = 1
  }
  story.load(clean)
  return story
}

export function createTales(saved = null, hasStar = (_id) => false) {
  const story = readStory(saved, hasStar)
  let home = ids.every(story.isRestored)

  function state(id) {
    const restored = story.isRestored(id)
    return { gathered: restored || story.count(tales[id]?.item) > 0, restored }
  }

  function label(id, kind) {
    if (!Object.hasOwn(tales, id)) return ''
    const { gathered, restored } = state(id)
    if (kind === 'gather') return gathered ? '' : 'Take ' + tales[id].item
    if (kind !== 'repair' || restored) return ''
    if (!gathered) return 'Need ' + tales[id].item
    return hasStar(id) ? tales[id].repair : 'Inspect'
  }

  function act(id, kind) {
    if (!label(id, kind)) return
    const tale = tales[id]
    if (kind === 'gather') {
      story.act({ type: 'action', id: `gather-${id}` })
      return { event: 'gather', notice: tale.found }
    }
    if (!state(id).gathered) return { event: 'locked', notice: tale.source }
    if (!hasStar(id)) return { event: 'locked', notice: tale.clue }
    if (!story.act({ type: 'restore', id }).ok) return
    home = ids.every(story.isRestored)
    return {
      event: 'repair',
      notice: home ? 'Twelve lights! Pip, our star, is home!' : tale.signal,
    }
  }

  return { save: story.save, state, act, label, home: () => home }
}
