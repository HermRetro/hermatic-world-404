import { ink } from '../../art/brush.js'

// Drawn once with each bank. Keep the bright edge for the walking surface
// and let the broken courses and roots fade into the dark below it.
function roots({ d, rnd }, x, y, earth, id) {
  const length = 12 + Math.floor(rnd() * (id === 'amber' ? 12 : 30))
  const lean = rnd() - 0.5
  for (let j = 0; j < length; j++) {
    const u = x + Math.round(lean * j + Math.sin(j / 4) * 2)
    const v = y + j
    const young = j < length / 2
    d('#292746', u - 1, v, young ? 4 : 2)
    d(j < 7 ? earth : young ? '#5b425a' : '#3c354e', u, v, young ? 2 : 1)
    if (j % 9 !== 5) continue
    const dir = rnd() < 0.5 ? -1 : 1
    const fork = 4 + Math.floor(rnd() * 6)
    for (let i = 0; i < fork; i++)
      d(id === 'root' ? '#345465' : '#493950', u + dir * i, v + Math.floor(i / 2), 1, 2)
    if (id === 'root') d('#54958f', u + dir * fork, v + Math.floor(fork / 2), 2, 2)
  }
}

function ice({ d, rnd }, x, y) {
  const count = 2 + Math.floor(rnd() * 3)
  for (let j = 0; j < count; j++) {
    const h = 6 + Math.floor(rnd() * 16)
    const u = x + j * 5 + Math.round(rnd() * 2)
    const w = h > 14 ? 4 : 3
    d('#354367', u, y, w, h - 2)
    d('#53678f', u, y, w - 1, h - 4)
    d('#748db0', u, y, 1, h - 5)
    d('#354367', u + 1, y + h - 2, w - 2, 3)
    d('#354367', u + 1, y + h + 1, 1, 2)
  }
}

function foundation({ d, rnd }, x, y, id) {
  const stone = id === 'rail' ? '#634153' : '#51445f'
  for (let row = 0; row < 3; row++) {
    const count = 4 - row
    for (let j = 0; j < count; j++) {
      if (row && rnd() < 0.25) continue
      const u = x + row * 5 + j * 11
      const v = y + row * 5
      d(ink, u, v, 11, 6)
      d(row ? '#302c4a' : stone, u, v, 10, 4)
      d(row ? '#433855' : '#806074', u, v, 6)
    }
  }
}

function stones({ d, disk, rnd }, x, ground, earth, id) {
  for (let j = 0; j < 6; j++) {
    const u = x + Math.round(28 * rnd())
    const v = Math.round(ground(u)) + 10 + Math.floor(15 * rnd())
    const r = 1 + Math.floor(rnd() * 4)
    disk(ink, u, v, r + 1, r)
    disk(id === 'drowned' ? '#274256' : '#413650', u, v, r, Math.max(1, r - 1))
    d(j === 0 ? earth : '#60516b', u - 1, v - r + 1, r)
  }
}

export function subsoil(b, { id, ground }, start, end, earth) {
  const trees = id === 'amber' || id === 'root' || id === 'ember' || id === 'cloud'
  let x = start + (trees ? 34 : 14)
  while (x + 46 <= end) {
    const y = Math.round(ground(x))
    let step = 36 + Math.floor(39 * b.rnd())
    if (trees) roots(b, x, y + 6, earth, id)
    else if (id === 'frost' && Math.abs(ground(x + 21) - y) < 4) ice(b, x, y + 8)
    else if ((id === 'rail' || id === 'silent') && Math.abs(ground(x + 44) - y) < 4) {
      let base = y
      for (let u = x; u < x + 44; u++) base = Math.max(base, Math.round(ground(u)))
      foundation(b, x, base + 6, id)
      step = Math.max(46, step)
    } else stones(b, x, ground, earth, id)
    x += step
  }
}
