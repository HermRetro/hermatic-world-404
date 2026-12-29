import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { patience } from '../paint/patience.js'

// Snow and colours need every pixel. One small program does both; where there is none, and where the processor
// would have to run it for want of a graphics card, plain.js gives the same idea with whole pictures.
const vertex = `#version 300 es
void main(){
  gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);
}`

const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D picture;
uniform int kind;
uniform ivec2 origin;
uniform ivec2 moved;
uniform float knobs[13];
uniform vec3 inks[9];
uniform vec3 circles[12];
uniform vec4 plots[16];
out vec4 pixel;
const int dots[16]=int[](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);

float speck(ivec2 p){
  uint n=uint(p.x)*374761393u+uint(p.y)*668265263u;
  n=(n^(n>>13))*1274126177u;
  return float((n^(n>>16))>>8)/16777216.;
}
float light(vec3 c){return dot(c,vec3(.299,.587,.114));}

vec3 toned(vec3 c,ivec2 world){
  int count=int(knobs[0]);
  float dot4=(float(dots[(world.y&3)*4+(world.x&3)])+.5)/16.-.5;
  float level=pow(light(c),knobs[2])*float(count-1)+dot4*knobs[1];
  return inks[clamp(int(floor(level+.5)),0,count-1)];
}
bool is(vec3 c,vec3 key){vec3 d=abs(c-key);return max(d.r,max(d.g,d.b))<.006;}
// Places without snow. The edge of a plot is frayed, a small square at a time.
bool cleared(ivec2 world){
  vec2 square=vec2(world&~7)+4.;
  for(int i=0;i<12&&circles[i].z>0.;i++)if(distance(square,circles[i].xy)<circles[i].z)return true;
  float fray=knobs[6]*speck((world>>3)+313);
  for(int i=0;i<16&&plots[i].z>plots[i].x;i++)
    if(square.x>plots[i].x+fray&&square.x<plots[i].z-fray&&square.y>plots[i].y+fray&&square.y<plots[i].w-fray)return true;
  return false;
}
ivec2 grained(ivec2 p,ivec2 grain){
  int row=int(floor(float(p.y)/float(grain.y)));
  if(knobs[9]>0.&&(row&1)==1)p.x+=grain.x/2;
  return ivec2(int(floor(float(p.x)/float(grain.x))),row);
}
// The noise of the air belongs to the glass, the noise of the ground to the ground, and what lives brings
// its own. How light the picture was says how much of the noise is light. Knobs: cut, still, hush, grain
// across and down, shade, fray, line that is being written, height of the picture, bond, bright, stays, reception.
vec3 snowed(vec3 c,ivec2 at,ivec2 world){
  if(cleared(world))return c;
  bool still=knobs[1]>0.;
  if(is(c,inks[6]))return still&&knobs[12]==0.?inks[5]:inks[4];
  if(is(c,inks[7]))return inks[5];
  ivec2 grain=ivec2(knobs[3],knobs[4]);
  ivec2 own=grained(world,grain),drifting=grained(at+moved,grain);
  float lit=light(c),shade=knobs[5],hush=knobs[2],below=float(at.y)-knobs[7]*knobs[8];
  bool ground=lit>knobs[0];
  if(below>0.){ground=false;shade=0.;}
  else if(below>-14.&&knobs[7]<1.&&!still)return speck(drifting)<.5?inks[1]:inks[8];
  // A better aerial. Separate the fixed grain on the slopes from what drifts in
  // the sky. When the signal comes up, the bright rim is the last part to fade.
  if(knobs[12]>0.&&below<=0.){
    float signal=knobs[12];
    if(ground){
      float depth=smoothstep(knobs[0],knobs[10],lit);
      float fade=still?0.:hush*(.59-.47*depth);
      vec3 stone=mix(inks[2],inks[3],depth);
      if(lit>=knobs[10])stone=inks[8];
      else if(!still)stone=mix(stone,speck(own)<.5?inks[2]:inks[3],1.-signal);
      return mix(stone,inks[0],fade);
    }
    float gain=.78+.22*knobs[11];
    vec3 air=mix(inks[0],c*1.12,gain);
    if(still)return air;
    vec3 fleck=speck(drifting)<.54?inks[0]:inks[1];
    return mix(fleck,air,signal*(.55+.45*gain));
  }
  if(ground&&(still||speck(own+977)>=hush)){
    if(lit>=knobs[10])return inks[8];
    float share=.5+shade*(clamp((lit-knobs[0])/(knobs[10]-knobs[0]),0.,1.)-.5);
    if(still)return mix(inks[2],inks[3],shade>0.?floor(share*4.)/3.:.35);
    return speck(own)<1.-share?inks[2]:inks[3];
  }
  float share=ground?.5:.5+shade*max(1.-hush,knobs[11])*(clamp(lit/knobs[0],0.,1.)-.5);
  if(still)return mix(inks[0],inks[1],shade>0.?floor(share*4.)/4.:speck(drifting)<.5?0.:.35);
  return speck(drifting)<1.-share?inks[0]:inks[1];
}
vec3 without(vec3 c){
  float high=max(c.r,max(c.g,c.b)),low=min(c.r,min(c.g,c.b)),span=high-low;
  if(span<.02)return c;
  float hue=high==c.r?mod((c.g-c.b)/span,6.):high==c.g?(c.b-c.r)/span+2.:(c.r-c.g)/span+4.;
  float off=abs(mod(hue-knobs[0]+9.,6.)-3.);
  return off<knobs[1]?vec3(light(c)):c;
}
void main(){
  ivec2 place=ivec2(gl_FragCoord.xy);
  ivec2 at=ivec2(place.x,textureSize(picture,0).y-1-place.y);
  vec4 c=texelFetch(picture,place,0);
  vec3 r=c.a>0.?c.rgb/c.a:c.rgb;
  if(kind==0)r=toned(r,at+origin);
  else if(kind==1)r=snowed(r,at,at+origin);
  else if(kind==2)r=without(r);
  else r=vec3(r[int(knobs[0])],r[int(knobs[1])],r[int(knobs[2])]);
  pixel=vec4(min(r,1.)*c.a,c.a);
}`

// Middle and half width of a family of colours, in sixths of the colour circle.
const hues = { warm: [0.35, 0.95], green: [2.2, 0.95], blue: [3.7, 0.65], violet: [4.9, 0.65] }
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

const settings = {
  tones: ({ inks, dots, lift }) => ({ kind: 0, knobs: [inks.length, dots, lift], inks }),
  snow: (one, { hush, moved }, reduced, height) => ({
    kind: 1,
    knobs: [
      one.cut,
      Number(reduced),
      hush,
      ...[one.grain, one.grain].flat().slice(0, 2),
      one.shade,
      one.fray,
      one.written,
      height,
      Number(one.bond),
      one.bright,
      one.stays,
      one.reception,
    ],
    inks: [...one.air, ...one.ground, ...one.life, ...one.tones, one.edge],
    moved,
    clear: one.clear,
  }),
  missing: ({ hue }) => ({ kind: 2, knobs: hues[hue] }),
  swapped: ({ order }) => ({ kind: 3, knobs: [...order].map((one) => 'rgb'.indexOf(one)) }),
}

function build(node) {
  const gl = node.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    // Three times as long as plain.js and more, measured. A tool that has the time gets the exact picture all the same.
    failIfMajorPerformanceCaveat: patience.sight < Infinity,
  })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.disable(gl.DITHER)
  gl.enable(gl.SCISSOR_TEST)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  // The picture lies in its texture just as it does on this canvas, so that what is drawn here can go back.
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST)
  const at = Object.fromEntries(
    ['kind', 'origin', 'moved', 'knobs', 'inks', 'circles', 'plots'].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ]),
  )
  return { gl, at }
}

// All of them are always handed over, so that none is left from the time before. Rows of squares begin four
// pixels above the zero of the world.
const none = { x: 0, y: 0, r: 0, left: 0, top: 0, right: 0, bottom: 0 }
const full = (list, n, of) => Array.from({ length: n }, (_, i) => list[i] ?? none).flatMap(of)
const round = (list) => full(list, 12, ({ x, y, r }) => [x, y - 4, r])
const square = (list) =>
  full(list, 16, ({ left, top, right, bottom }) => [left, top - 4, right, bottom - 4])

/**
 * `(picture, view, effects, reduced) => canvas`, or null without WebGL2. Every effect is `{ one, come, squares }`
 * and changes the picture in its squares only, on top of those before it; what is around them on the canvas has no
 * meaning. The way there and back costs more than all of them, so it is gone once. `come` is how far a snow has
 * come: `{ hush, moved: [x, y] }`.
 */
export function shader() {
  let node, program
  let ready = false
  function setup() {
    ready = true
    node = canvas(1, 1)
    program = build(node)
    node.addEventListener?.('webglcontextlost', () => (program = null))
  }
  function choose({ gl, at }, { one, come }, reduced, height) {
    const {
      kind,
      knobs,
      inks = [],
      moved = [0, 0],
      clear,
    } = settings[one.kind](one, come, reduced, height)
    gl.uniform1i(at.kind, kind)
    gl.uniform2i(at.moved, ...moved)
    gl.uniform1fv(at.knobs, knobs)
    if (inks.length) gl.uniform3fv(at.inks, inks.flatMap(rgb))
    if (!clear) return
    gl.uniform3fv(at.circles, round(clear.filter((place) => 'r' in place)))
    gl.uniform4fv(at.plots, square(clear.filter((place) => 'left' in place)))
  }
  return (picture, { ox, oy }, effects, reduced) => {
    if (!ready) setup()
    if (!program) return null
    const { gl, at } = program
    const { width, height } = picture
    if (node.width !== width || node.height !== height) {
      node.width = width
      node.height = height
      gl.viewport(0, 0, width, height)
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    gl.uniform2i(at.origin, ox, oy - 4)
    for (const [n, effect] of effects.entries()) {
      choose(program, effect, reduced, height)
      const places = effect.squares.map(([x, y, w, h]) => [x, height - y - h, w, h])
      for (const place of places) {
        gl.scissor(...place)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      // The next one works on what this one has made.
      if (n + 1 < effects.length)
        for (const [x, y, w, h] of places) gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x, y, x, y, w, h)
    }
    return node
  }
}
