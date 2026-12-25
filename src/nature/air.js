import { clamp, lerp } from '@hermretro/hermatic-engine/core/math'

// What may be asked of the sky. Three things have a say in the weather besides nature: a kind that was
// asked for (`asked`), the place she is in, which names single values (`own`), and a hand on the clock
// (`hurried`). Whatever is drawn, heard or asked for goes through here, so all of it changes together.

/** How long one weather takes to give way to another, in seconds, and how long a place takes. */
const turning = 3
const entering = 1.5

/** The sky as nature makes it. */
export const calm = () => ({
  asked: null,
  own: null,
  hurried: false,
  // Every kind that still has a part in the air. The parts add up to 1; null is nature's own weather.
  parts: [{ kind: null, share: 1 }],
  // What single values the place has taken over, and how far: { value, share }.
  felt: new Map(),
})

const shortWay = (from, to) => ((((to - from) % 24) + 36) % 24) - 12
const alongHours = (from, to, u) => (from + shortWay(from, to) * u + 24) % 24

function shift(air, u) {
  let part = air.parts.find(({ kind }) => kind === air.asked)
  if (!part) air.parts.push((part = { kind: air.asked, share: 0 }))
  if (part.share === 1) return
  const share = Math.min(1, part.share + u)
  const rest = (1 - share) / (1 - part.share)
  for (const one of air.parts) one.share *= rest
  part.share = share
  air.parts = air.parts.filter(({ share }) => share > 1e-3)
}

function feel({ felt, own }, u) {
  for (const [name, value] of Object.entries(own ?? {})) {
    if (typeof value !== 'number') continue
    const now = felt.get(name)
    if (!now) {
      felt.set(name, { value, share: u })
      continue
    }
    now.share = Math.min(1, now.share + u)
    if (name === 'hour') now.value = alongHours(now.value, value, u)
    else now.value += clamp(value - now.value, -u, u)
  }
  for (const [name, now] of felt)
    if (typeof own?.[name] !== 'number' && (now.share -= u) <= 0) felt.delete(name)
}

/** One small step towards what is asked for. */
export function drift(air, dt) {
  shift(air, dt / turning)
  feel(air, dt / entering)
}

/** Everything asked for is there at once: for a cut from one place to another. */
export function settle(air) {
  shift(air, 1)
  feel(air, 1)
}

/** The hour as it looks here, if the place has one of its own. */
export function seenHour({ felt }, hour) {
  const now = felt.get('hour')
  return now ? alongHours(hour, now.value, now.share) : hour
}

const amounts = ['rain', 'snow', 'fog', 'gust', 'wet', 'cover', 'wind', 'flash', 'power']

/** One sky out of several. The largest part says what the weather is called. */
export function blend(parts) {
  const most = parts.reduce((a, b) => (b.share > a.share ? b : a))
  if (parts.length === 1) return most.sky
  const sky = { ...most.sky, strength: most.sky.strength * most.share }
  for (const name of amounts)
    sky[name] = parts.reduce((sum, part) => sum + part.sky[name] * part.share, 0)
  sky.power = most.sky.power * most.share
  return sky
}

const breeze = ({ gust, snow }) => 1 + gust * 5 + snow * 2

/** Lets the place have its way with the values it names. */
export function govern(sky, felt) {
  if (!felt.size) return sky
  const one = { ...sky }
  const say = (name, values) => {
    const now = felt.get(name)
    if (now) for (const value of values) one[value] = lerp(sky[value], now.value, now.share)
  }
  say('rain', ['rain', 'wet'])
  say('snow', ['snow', 'cover'])
  say('fog', ['fog'])
  say('wind', ['gust'])
  say('night', ['night', 'darkness'])
  one.wind = (sky.wind / breeze(sky)) * breeze(one)
  if (one.rain < sky.rain) one.flash = (sky.flash * one.rain) / sky.rain
  const stars = felt.get('stars')
  if (stars) {
    const power = lerp(sky.event === 'meteors' ? sky.power : 0, stars.value, stars.share)
    if (power > 0) Object.assign(one, { event: 'meteors', power })
    else if (sky.event === 'meteors') Object.assign(one, { event: '', power: 0 })
  }
  return one
}

const enough = 0.4
const amount = {
  rain: (sky) => sky.rain,
  snow: (sky) => sky.snow,
  fog: (sky) => sky.fog,
  wind: (sky) => sky.gust,
  stars: (sky) => (sky.event === 'meteors' ? sky.power : 0),
}

/**
 * One word for a sky: clear, rain, storm, fog, snow, wind or stars. The place's own weather comes first,
 * then what was asked for, then nature's. Falling stars count whenever nobody asked for anything else.
 */
export function nameOf(sky, { parts, felt }) {
  const holds = (name) => amount[name](sky) > enough
  const [own] = [...felt]
    .filter(([name, { share }]) => amount[name] && share > 0.5 && holds(name))
    .map(([name]) => name)
    .sort((a, b) => amount[b](sky) - amount[a](sky))
  const { kind } = parts.reduce((a, b) => (b.share > a.share ? b : a))
  let word = sky.strength > enough ? sky.weather : 'clear'
  if (word === 'storm' && !holds('rain')) word = holds('wind') ? 'wind' : 'clear'
  if (amount[word] && !holds(word)) word = 'clear'
  if (own) return word === 'storm' && (own === 'rain' || own === 'wind') ? word : own
  if (holds('stars') && [null, 'clear', 'stars'].includes(kind)) return 'stars'
  return word
}
