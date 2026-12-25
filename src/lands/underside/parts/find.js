/** The thing of the same land with this name. */
export const find = (it, name) => it.land.things.find((one) => !one.gone && one.name === name)
