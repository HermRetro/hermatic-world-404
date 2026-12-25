// The port that stood here. The sea came up to row 62, so boats and boards lie at that height across the gulf.
const boards = (long) => ['_'.repeat(long)]
const wall = (wide, tall) => Array(tall).fill('%'.repeat(wide))

/** What differs there, by the room's column and row. */
const differs = {
  // A ferry pontoon lies where the jetty is now, and touches the shore on both sides.
  '1,2': [{ at: [19, 16], map: wall(12, 1) }],
  // The mouth of the Lee is boarded up.
  '2,2': [{ at: [22, 9], map: wall(1, 7) }],
  // From the edge of the ledge beside the rope to the doorstep of Bell Rock, and on towards the pails.
  '2,3': [{ at: [25, 2], map: boards(15) }],
  '3,3': [
    { at: [0, 2], map: boards(5) },
    { at: [17, 2], map: boards(14) },
  ],
  // A gangway down into the dock, for a ship that is late.
  '6,2': [
    { at: [2, 13], map: boards(3) },
    { at: [5, 14], map: boards(3) },
    { at: [8, 15], map: boards(3) },
    { at: [11, 16], map: boards(12) },
  ],
}

/** Gives a room its old page. */
export const withThen = (room) => {
  const then = differs[String(room.at)]
  return then ? { ...room, then } : room
}
