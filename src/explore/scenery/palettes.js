// Zenith, sky, horizon, distant ridge, middle distance, nearest silhouettes,
// light, and the material that catches it at the edge of the path.
const places = new Map()
function paint(id, colors, country, weather, water = false) {
  const [top, sky, haze, far, mid, near, light, rim] = colors.split(' ').map((hex) => '#' + hex)
  places.set(id, {
    id,
    top,
    sky,
    haze,
    far,
    mid,
    near,
    light,
    rim,
    country,
    weather,
    water,
    seed: places.size + 1,
  })
}

paint('samehill', '212342 5a6282 e8aa88 7782a4 484a73 333959 ffbb79 e5b489', 'downs', 'wind')
paint('marsh', '0d1d38 27606e 9fc28b 477b79 245362 1c3049 fde698 b4d27f', 'wetland', 'flies', true)
paint('whispering-pines', '0c1735 344667 e69b86 805978 3a3859 1b2343 ffce83 f3ab76', 'forest', 'pollen')
paint('sunset-lake', '101a3a 754564 ffad66 b1656e 5d4266 282749 ffe18e ffbd71', 'lake', 'flies', true)
paint('twilight-ruins', '181938 754365 ffa06c ae6075 594162 302542 ffdf94 e29774', 'ruin', 'dust', true)
paint(
  'crystal-caverns',
  '100f32 432960 9a599f 573e83 332e69 1e1d4b 86fbfc c596fa',
  'cave',
  'crystal',
  true,
)
paint('moonlit-heights', '081338 2e5181 85ccd0 5674ac 394b83 222950 fae6b8 d5eff0', 'peaks', 'snow')
paint('observatory', '090f2b 3a367a c37892 65508b 453568 24224b fde5ae d69882', 'peaks', 'stars')
paint('edge', '716894 c49bab fff4e9 d2abb8 9b82a1 5e5078 fff6e3 fcd7bd', 'clouds', 'wind')
paint('unfinished', '0f1c44 1b3059 4d7da8 23406f 162e57 131e42 f3b178 8db8e0', 'paper', 'ink')

paint('thumbnail', '18152e b36551 fdda89 cd875c 77455a 39263f ffefad f6cb6e', 'downs', 'pollen')
paint('canopy', '0d1f34 24736b c2d887 65a582 367367 173c48 ffec93 a4d873', 'forest', 'leaves')
paint('harbour', '182044 416297 e7ad96 8b83a6 424d7a 2b3353 ffdb92 dfa48a', 'clouds', 'rain')
paint('cloud', '191b49 41669e fca5b0 b482b0 655791 393662 ffe2ae edbdc9', 'clouds', 'wind')
paint('blank', '14152e 353655 85778e 615673 3d3a5c 25223f fff6dd dbb785', 'paper', 'ink')
paint('deadair', '090f23 1a2748 627393 39486d 273558 171d3c cce4ff 7b9bce', 'clouds', 'rain')
paint('sleeper', '070f2c 232a52 965367 513155 422849 211c38 ffb965 bd7153', 'peaks', 'stars')
paint('rail', '1b1834 85544f fdb363 b77454 734454 392841 ffda8a f5ac70', 'peaks', 'smoke')
paint('frost', '0d2544 439095 c8ddc1 729fa9 406486 223953 c1f7ea dcfaff', 'peaks', 'snow', true)

paint('burrows', '1f142a 432a45 965353 63384d 492840 27182e ffd792 dc8e61', 'earth', 'dust')
paint('waterworks', '0c1c33 163a56 41948e 20536a 16394a 101c2e ffce85 73bcb2', 'vault', 'drips', true)
paint('undercroft', '15132c 332952 785e7d 443a69 322b55 211c3c ffc687 ac95b5', 'vault', 'dust')
paint('mines', '090c23 251f45 63517c 3a2f63 292246 16152a e2bbff b489cf', 'cave', 'crystal', true)
paint('clockwork', '221825 533530 ad6d41 684032 41282c 241822 ffd18a d58a55', 'vault', 'smoke')
paint('still', '221c37 473452 b18c80 665269 4c394d 302339 ffe1a3 d3ae77', 'vault', 'dust', true)
paint('root', '111d30 24534e 83a559 457866 294f4d 142934 e2ee74 a0bc60', 'earth', 'flies', true)
paint('overflow', '0b102a 1d2f56 498da3 2a4973 203354 151b38 b5dfec 80b2de', 'cave', 'rain', true)
paint('underside', '23607c 1c2347 cf7559 1d405d 1d4a63 102935 ffd69a 97e2be', 'cave', 'rise', true)
paint('seam', '121329 2c2140 935950 483249 372139 211a31 ffb567 d29c67', 'earth', 'dust')

paint('shore', '1c2651 a86295 febd93 ca7b80 824c77 382e56 ffe59b f5c083', 'coast', 'wind', true)
paint('coast', '0e1b3d 276181 f4ac85 827592 35466c 212746 ffca84 e0ab78', 'coast', 'rain', true)
paint('drowned', '071c31 20556a 66a99a 457c84 285168 162d4a 89ecc9 85bbae', 'wetland', 'drips', true)
paint('amber', '351d3c b55849 ffc55c d38746 883b44 452038 ffee8d f2c14d', 'downs', 'pollen')
paint('ember', '281331 a73249 ff8a48 b74c4b 6a263f 361a35 ffcc70 f4954e', 'forest', 'ash')
paint('glass', '201435 b45376 ffcd89 cd7871 863963 442342 fbe68c f8dca2', 'desert', 'wind')
paint('silent', '131834 663f6e f3a183 9b5977 4f325c 291d40 fccf8a bc888a', 'ruin', 'dust')
paint('basin', '090f29 3c3678 9283c9 564f9b 352c70 201e45 c6fffd c0b0ee', 'lake', 'stars', true)

paint('frames', '16143a 4e397d fc8790 91587f 554479 271f45 ffe6be 7ee0de', 'paper', 'ink')
paint('rainwell', '071526 153842 398987 23565e 123741 0b1e2c c6ffdb 71cbc3', 'cave', 'drips', true)

export function blend(a, b, u) {
  let color = '#'
  for (let i = 1; i < 7; i += 2) {
    const v = parseInt(a.slice(i, i + 2), 16)
    const end = parseInt(b.slice(i, i + 2), 16)
    color += Math.round(v + (end - v) * u)
      .toString(16)
      .padStart(2, '0')
  }
  return color
}

const moonlight = new Map()
for (const [id, p] of places) {
  const q = { ...p, night: true }
  for (const [part, tint, weight] of [
    ['top', '#070e24', 0.86],
    ['sky', '#172a58', 0.74],
    ['haze', '#517bab', 0.73],
    ['far', '#344476', 0.72],
    ['mid', '#212d54', 0.65],
    ['near', '#101a37', 0.53],
    ['light', '#bdefff', 0.67],
    ['rim', '#9ddaff', 0.58],
  ])
    q[part] = blend(p[part], tint, weight)
  moonlight.set(id, q)
}

export const palette = (site, night) => (night ? moonlight : places).get(site.id)
