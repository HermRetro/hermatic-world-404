/**
 * What the marsh has only had since it became one: water, frogs, lights, all that lies on the bed of the lake.
 * Through the handheld none of it is there. Loads stay as they are, so that nothing she carries is taken from her.
 */
export const onlyNow = (things) =>
  things
    .flat(4)
    .map((it) =>
      it.era || it.page || it.kind.what || it.weight !== undefined ? it : { ...it, era: 'now' },
    )
