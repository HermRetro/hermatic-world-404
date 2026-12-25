import { at } from '../../kit/place.js'
import { farHouse } from '../parts/farhouse.js'
import { unseenDoor, unseenHouse } from '../parts/unseenhouse.js'

// The house that is never nearer: a stair of four steps over column 88, and a door at the end of it.
export const lostHouse = [farHouse, unseenHouse, at(92, 23, unseenDoor)]
