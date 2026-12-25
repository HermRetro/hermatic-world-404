import { at } from '../../kit/place.js'
import { mastSwitch, panel, socket } from '../parts/panel.js'

// 9, On the Same Page. Nobody takes the valves away: they burn on the channel on which they were put in. The set
// beside the panel is there to turn first.
const holes = [0, 1, 2, 3].flatMap((hole) => [1, 2, 3, 4].map((channel) => socket({ hole, channel })))

export const mast = at(130, 15, panel({ id: 'panel' }), holes, mastSwitch({ id: 'mast-switch' }))
