// Light, glass, gold and liquid. Everything that shines in the shop is drawn here:
//   1. the shadow: the bottle's outline, blurred, falls on the wall; the liquid lets coloured light through
//   2. the wall with the big word, the shadow on top of it, then the inside of the bottle
//   3. the finished picture: gold, and thick clear glass that bends picture 2
import * as THREE from "three";
import { touch } from "./pace.js";

const STEPS = touch ? 12 : 20; // how finely the light in the air is followed

// colours are worked out in linear light and written the way a screen wants them
export const COMMON = `
  precision highp float;
  uniform vec3 uA, uB, uC, uHi; uniform vec2 uL; uniform float uT;
  vec3 tone(vec3 c){ c = max(c, 0.); vec3 over = .72 + .28 * (1. - exp(-(c - .72) / .28)); return pow(mix(c, over, step(.72, c)), vec3(1. / 2.2)); }
  vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
  // a softbox hanging in direction c: crisp edges, brighter towards its top
  float box(vec3 d, vec3 c, vec2 s, float k){
    c = normalize(c); float t = dot(d, c); if (t <= .02) return 0.;
    vec3 r = normalize(cross(vec3(0., 1., .001), c)), u = cross(c, r); vec2 p = vec2(dot(d, r), dot(d, u)) / t;
    vec2 q = smoothstep(s + k, s - k, abs(p)); return q.x * q.y * (.35 + .65 * smoothstep(-s.y, s.y, p.y));
  }
  // the lamp is a tall window, upper right; its bars show in every reflection
  float window(vec3 d, vec3 c, vec2 s, float k){
    c = normalize(c); float t = dot(d, c); if (t <= .02) return 0.;
    vec3 r = normalize(cross(vec3(0., 1., .001), c)), u = cross(c, r); vec2 p = vec2(dot(d, r), dot(d, u)) / t;
    vec2 q = smoothstep(s + k, s - k, abs(p)), bar = smoothstep(.018 - k, .03 + k, abs(p - vec2(0., .12)));
    return q.x * q.y * mix(1., bar.x * bar.y, smoothstep(.2, .05, k)) * (.4 + .6 * smoothstep(-s.y, s.y, p.y));
  }
  // the room as a mirror sees it: dark behind the camera, so that the front of the glass stays clear
  vec3 room(vec3 d, float k){
    float h = d.y * .5 + .5;
    vec3 c = mix(uC * .3, mix(uB, uA, .55) * .6, h * h) + uA * .42 * smoothstep(.1, -.9, d.z);
    c *= mix(.4, 1.3, smoothstep(-.9, .9, d.x));
    vec3 warm = vec3(1., .965, .91), cool = vec3(.86, .93, 1.);
    c += warm * 13. * window(d, vec3(.84 + uL.x * .22, .5 + uL.y * .16, .42), vec2(.44, .7), k);
    c += warm * 6. * box(d, vec3(.4 + uL.x * .3, 1., .22), vec2(.66, .24), k);
    c += warm * 7. * box(d, vec3(.78, .35, -.76), vec2(.34, 1.1), k * 2.);
    c += cool * 4.2 * box(d, vec3(-.95, .08, .26), vec2(.06, 1.15), k) + cool * 1.7 * box(d, vec3(-.75, .1, -.8), vec2(.26, 1.), k * 2.);
    c += (uA * .5 + .5) * 1.5 * box(d, vec3(-.72, .34, .5), vec2(.36, .5), k + .22);       // a white board on the left throws some of it back
    c += uA * .5 * smoothstep(-.02 - k, .03 + k, d.y) * smoothstep(.75, 0., d.y) - uB * .1 * smoothstep(.0, -.3, d.y);  // the edge of the floor
    c += warm * 1.2 * box(d, vec3(-.3, -.64, .7), vec2(.24, .1), k * 2.);
    return max(c, 0.);
  }
  // two narrow tubes of light beside the window: the crisp slanting stripes on polished glass
  float stripes(vec3 d){
    vec3 c = normalize(vec3(.53 + uL.x * .08, .16, .83)); float t = dot(d, c); if (t < .3) return 0.;
    vec3 r = normalize(cross(vec3(0., 1., 0.), c)), u = cross(c, r); vec2 p = vec2(dot(d, r), dot(d, u)) / t; p.x += p.y * .3; float w = fwidth(p.x) * 1.5 + .0015;
    return (smoothstep(.03 + w, .03 - w, abs(p.x)) * .62 + smoothstep(.0065 + w, .0065 - w, abs(p.x - .052)) ) * smoothstep(2.4, .5, abs(p.y));
  }
  const vec3 SUN = vec3(.62, .6, .5);
  // light bent by moving water: bright threads that wander
  float threads(vec2 p, float t, float fine){
    p += .55 * sin(p.yx * 1.7 + vec2(t, -t * .8)); p += .33 * sin(p.yx * 3.3 + vec2(-t * 1.25, t * 1.1)); p += .16 * sin(p.yx * 6.1 + vec2(t * .7, t * 1.6));
    float v = sin(p.x * 2.2) + sin(p.y * 2.05 + 1.); return pow(1. - min(abs(v), 2.) * .5, fine);
  }`;
const BODY = `varying vec3 vP, vN, vS, vE, vO;`, MATS = `uniform mat4 projectionMatrix, modelMatrix;`;
const SOLID = `attribute vec3 soft, ed; ${BODY}
  void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; vS = mat3(modelMatrix) * soft; vE = ed; vO = position; gl_Position = projectionMatrix * viewMatrix * w; }`;
// how close this pixel is to a cut edge: 1 on the edge, 0 away from it
const EDGE = `float edge(float w){ float px = length(fwidth(vP)), d = min(vE.x, min(vE.y, vE.z)) * uK; return 1. - smoothstep(w * uK * .5, w * uK * .5 + px * 1.3, d); }`;
const QUAD = "varying vec2 p; void main(){ p = uv; gl_Position = vec4(position.xy, 0., 1.); }";

export class Studio {
  constructor(renderer) {
    this.r = renderer; renderer.autoClear = false; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // our shaders write finished colours
    const shared = (this.shared = { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Color() }, uHi: { value: new THREE.Color() }, uL: { value: new THREE.Vector2(0, 0) }, uT: { value: 0 } });
    this.col = { value: new THREE.Color("#ffcd74") }; this.rough = { value: .03 }; // one metal for all its parts
    const rt = (o) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, ...o });
    this.back = rt({ depthBuffer: true }); this.shade = [rt(), rt()]; this.rays = rt();
    for (const t of [this.back, this.rays, ...this.shade]) t.texture.colorSpace = THREE.NoColorSpace;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.flatScene = new THREE.Scene(); this.flatScene.add(this.quad);
    this.lamp = { value: new THREE.Vector2(1.02, 1.12) }; // where the lamp hangs, in parts of the picture
    const mat = (uniforms, fragmentShader, o) => new THREE.ShaderMaterial({ uniforms, vertexShader: QUAD, fragmentShader, depthTest: false, depthWrite: false, ...o });
    this.blurMat = mat({ tex: { value: null }, stp: { value: new THREE.Vector2() } }, `varying vec2 p; uniform sampler2D tex; uniform vec2 stp;
      void main(){ vec4 c = texture2D(tex, p) * .1964; for (int i = 1; i < 7; i++) { float f = float(i), w = exp(-f * f / 12.) * .1964; c += (texture2D(tex, p + stp * f) + texture2D(tex, p - stp * f)) * w; } gl_FragColor = c / 1.18; }`);
    // light you can see in the air: shafts from the lamp, and the bottle standing in them
    this.airMat = mat({ ...shared, sh: { value: this.shade[0].texture }, lamp: this.lamp, ratio: { value: 1 } }, `${COMMON} varying vec2 p; uniform sampler2D sh; uniform vec2 lamp; uniform float ratio;
      float h1(float x){ return fract(sin(x * 91.7) * 4375.85); } float n1(float x){ float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)); }
      void main(){
        vec2 d = lamp - p, q = d * vec2(max(ratio, 1.15), 1.); float far = length(q) * mix(1.42, 1., smoothstep(.6, .9, ratio)), a = atan(q.x, q.y); vec2 stop = vec2(0.);
        for (int i = 0; i < ${STEPS}; i++) stop += texture2D(sh, p + d * (float(i) + .5) / ${STEPS}. * .6).rg;
        stop = min(stop / ${STEPS}. * vec2(3.1, 2.4), 1.);
        float shaft = .6 * n1(a * 9. + uT * .07) + .4 * n1(a * 23. - uT * .11 + 4.); shaft = .16 + 1.1 * smoothstep(.3, .82, shaft);
        float reach = exp(-far * 1.05) * smoothstep(0., .25, far); gl_FragColor = vec4(shaft * reach * (1. - stop.x * .92), stop.y * (.4 + .6 * shaft) * reach, 0., 1.);
      }`);
    this.copyMat = mat({ tex: { value: this.back.texture } }, "varying vec2 p; uniform sampler2D tex; void main(){ gl_FragColor = vec4(texture2D(tex, p).rgb, 1.); }");
    const W = (this.wall = { ...shared, sh: { value: this.shade[0].texture }, air: { value: this.rays.texture }, lamp: this.lamp, far: { value: .11 }, ratio: { value: 1 }, spot: { value: new THREE.Vector2(.5, .5) }, flat3: { value: new THREE.Vector4(0, 0, 0, 0) }, lit: { value: 1 },
      w0: { value: null }, w1: { value: null }, l0: { value: null }, l1: { value: null }, rect: { value: new THREE.Vector4(.5, .5, .5, .3) }, swap: { value: 1 }, dir: { value: 1 }, rise: { value: 0 }, words: { value: 0 }, lod: { value: 0 } });
    this.wallMat = mat(W, `${COMMON} varying vec2 p;
      uniform sampler2D sh, air, w0, w1, l0, l1; uniform vec2 lamp, spot; uniform float far; uniform vec4 rect, flat3; uniform float ratio, swap, dir, rise, words, lit, lod;
      float letter(sampler2D w, vec2 q){ vec2 in2 = step(0., q) * step(q, vec2(1.)); return textureLod(w, clamp(q, 0., 1.), lod).a * in2.x * in2.y; }
      float grain(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
      // letters leave and arrive one after another, smeared while they are fast
      float word(sampler2D w, sampler2D l, vec2 q, float from){
        float i = textureLod(l, vec2(q.x, .5), 0.).r, k = clamp(swap * 1.75 - i * .75, 0., 1.), go = 1. - pow(1. - k, 4.), v = swap < 1. ? pow(1. - k, 3.) * step(.001, k) : 0.;
        q.y += (from > .5 ? 1. - go : -go) * 1.9 * dir; float a = 0.;
        float g = grain(gl_FragCoord.xy);
        if (v < .01) a = letter(w, q); else for (int j = 0; j < 8; j++) a += letter(w, q + vec2(0., ((float(j) + g) / 8. - .5) * v * .4)) / 8.; return a; }
      void main(){
        if (flat3.a > .5) { gl_FragColor = vec4(flat3.rgb, 1.); return; }
        vec2 s = vec2(ratio, 1.);
        // the lamp hangs outside the picture, upper right; the wall sinks into the dark away from it
        vec2 q = (p - lamp) * vec2(max(ratio, 1.15), 1.); float d = length(q) * mix(1.42, 1., smoothstep(.6, .9, ratio)), pool = exp(-d * d * 1.25), core = exp(-d * d * 7.);
        vec3 c = mix(uC * .6, uB * .8, smoothstep(1.75, .1, d)); c = mix(c, uA, pool * .36); c += (uA * .6 + uHi * .4) * core * .6;
        c += uB * .12 * exp(-dot((p - spot) * s, (p - spot) * s) * 5.);
        c *= 1. - .25 * pow(1. - p.y, 3.);
        float ink = 0.;
        if (words > .5) { vec2 w = (p - rect.xy) / (rect.zw * 2.) + .5; w.y -= rise; ink = word(w1, l1, w, 1.); if (swap < 1.) ink = max(ink, word(w0, l0, w, 0.)); }
        vec3 paint = mix(vec3(.97, .96, 1.), uHi + .1, .1) * (.4 + .72 * smoothstep(1.95, .2, d)); c = mix(c, paint, ink);
        // what stands in the light
        // a shadow is the outline seen from the lamp: it slides away from it and grows
        vec2 s1 = texture2D(sh, mix(p, lamp, far)).rg, s2 = texture2D(sh, mix(p, lamp, far * 1.8)).rg;
        float dark = clamp(s1.r * .84 + s2.r * .4, 0., .9), tint = clamp(s1.g * .7 + s2.g * .75, 0., 1.);
        c *= 1. - dark * lit * (1. - tint * .45);
        if (tint > .01) { float wob = .7 + .9 * threads(p * s * 7. + vec2(uT * .1, 0.), uT * .7, 3.);
        c += uHi * (uHi * .6 + .4 * uA) * tint * tint * wob * .5 * lit * (1. - .88 * words * smoothstep(.36, .2, p.x) * smoothstep(.36, .25, p.y)); } // the price stands down there
        vec2 w2 = texture2D(air, p).rg; c += ((uA * .75 + uHi * .2 + .035) * w2.r * .54 + uHi * uHi * w2.g * .5) * lit;
        gl_FragColor = vec4(tone(c) + (grain(gl_FragCoord.xy) - .5) / 90., 1.);
      }`);
  }
  // have the graphics card translate every shader in the background before the first picture
  async warm(scene, cam) {
    for (const m of [this.blurMat, this.airMat, this.wallMat, this.copyMat]) { this.quad.material = m; await this.r.compileAsync(this.flatScene, this.cam); }
    await this.r.compileAsync(scene, cam);
  }
  size(w, h, dpr) {
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, false);
    const W = Math.round(w * dpr), H = Math.round(h * dpr); this.back.setSize(W, H);
    const k = 300 / H; this.sw = Math.round(W * k); this.shade.forEach((t) => t.setSize(this.sw, 300)); this.rays.setSize(Math.round(this.sw * .6), 180); this.wall.ratio.value = this.airMat.uniforms.ratio.value = W / H;
  }
  dye(s) { const u = this.shared; u.uA.value.set(s.a); u.uB.value.set(s.b); u.uC.value.set(s.c); u.uHi.value.set(s.hi); }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.flatScene, this.cam); }
  // how soft the shadow is, in parts of the picture's height
  render(scene, cam, { soft = 1, flat = null } = {}) {
    const r = this.r, [s0, s1] = this.shade;
    this.wall.flat3.value.set(flat ?? 0, flat ?? 0, flat ?? 0, flat === null ? 0 : 1);
    if (flat === null) {
      r.setRenderTarget(s0); r.setClearColor(0, 1); r.clear(); cam.layers.set(3); r.render(scene, cam);
      for (const k of [1, 2.4]) {
        this.blurMat.uniforms.tex.value = s0.texture; this.blurMat.uniforms.stp.value.set((k * soft) / this.sw, 0); this.pass(this.blurMat, s1);
        this.blurMat.uniforms.tex.value = s1.texture; this.blurMat.uniforms.stp.value.set(0, (k * soft) / 300); this.pass(this.blurMat, s0);
      }
      this.pass(this.airMat, this.rays);
    }
    r.setRenderTarget(this.back); r.clear(); this.pass(this.wallMat, this.back);
    cam.layers.set(1); r.render(scene, cam);
    this.pass(this.copyMat, null); r.clearDepth(); cam.layers.set(2); r.render(scene, cam);
  }

  // ---- what a bottle is made of
  materials(s) {
    const sh = this.shared, uK = { value: 1 }, hi = { value: new THREE.Color(s.hi) }, lo = { value: new THREE.Color(s.lo) };
    const base = { ...sh, uK, air: { value: this.rays.texture }, lit: this.wall.lit };
    const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
    const M = (uniforms, fragmentShader, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...base, ...uniforms }, vertexShader: SOLID, fragmentShader: `${COMMON} ${MATS} uniform float uK, lit; uniform sampler2D air; ${BODY} ${EDGE} vec3 mist(){ vec4 c = projectionMatrix * viewMatrix * vec4(vP, 1.); return (uA * .75 + uHi * .2 + .05) * texture2D(air, c.xy / c.w * .5 + .5).r * lit; }
${fragmentShader}`, ...o });
    const liquid = { hi, lo, mid: { value: new THREE.Vector3() }, up: { value: new THREE.Vector3(0, 1, 0) }, rip: { value: 0 }, lens: { value: new THREE.Vector3(1, 1, 2) }, span: { value: new THREE.Vector2(0, 1) } };
    const metal = () => ({ col: this.col, rough: this.rough, knurl: { value: 0 }, shut: { value: 0 } });
    return {
      uK, liquid,
      // the far wall of the glass: only what it reflects and its cut edges
      far: M({}, `void main(){ vec3 V = normalize(cameraPosition - vP), N = -normalize(vN), S = -normalize(vS); float e = edge(.03);
        N = normalize(mix(N, S, e * .6)); float f = .03 + .6 * pow(1. - abs(dot(N, V)), 4.);
        vec3 c = room(reflect(-V, N), .03) * f * .35 + e * (.05 + room(reflect(-V, S), .1) * .05); gl_FragColor = vec4(c * .9, 1.); }`, { side: THREE.BackSide, ...add }),
      // the liquid: a full inner form, filled up to a surface that tilts and ripples
      liquidMat: M(liquid, `uniform vec3 hi, lo, mid, up, lens; uniform vec2 span; uniform float rip;
        float wave(vec2 q){ return (sin(q.x * 5.5 + uT * 6.) + .6 * sin(q.x * 11. - uT * 8.5 + q.y * 4.)) * rip; }
        float within(vec3 q){ vec3 l = transpose(mat3(modelMatrix)) * (q - mid) / (uK * uK); return pow(abs(l.x) / lens.x, lens.z) + pow(abs(l.z) / lens.y, lens.z); }
        void main(){
          vec3 D = normalize(vP - cameraPosition), N = normalize(vN), S = normalize(vS); float e = edge(.02);
          vec3 r = (vP - mid) / uK; float h = dot(r, up) - wave(r.xz), dn = dot(D, up), t = -h * uK / (abs(dn) < 1e-4 ? 1e-4 : dn);
          float in2 = t > 0. ? within(vP + D * t) : 9., px = length(fwidth(vP)) / uK, sky = 1. - smoothstep(.96, 1., in2);
          float rim = smoothstep(.8, .97, in2) * sky;
          float fr = pow(1. - max(dot(N, -D), 0.), 3.);
          vec3 glint = room(reflect(D, N), .04);
          if (h > 0.) { // air above it
            vec3 c = hi * .55 + lo * .25 + rim * (hi * .7 + .25) + glint * .05; float a = sky * .82;
            vec3 g = vec3(.9) * e * .5 + glint * .12 * fr; gl_FragColor = vec4(tone(mix(g, c, a)), max(a, clamp(e * .4 + fr * .25, 0., 1.))); return; }
          float y = clamp((vO.y - span.x) / (span.y - span.x), 0., 1.); vec2 b = vec2(r.x / lens.x + .24, y * 1.5 - .55);
          float glow = exp(-dot(b, b) * .95);
          vec3 c = mix(lo * .3, lo * 1.15, smoothstep(.05, .95, glow)); c = mix(c, hi, pow(glow, 3.) * .15);
          c *= .62 + .6 * smoothstep(-.5, .95, dot(N, normalize(SUN))); c += hi * .2 * smoothstep(.35, 1., r.x / lens.x) * smoothstep(.2, .9, y); c *= 1. - .42 * smoothstep(.55, 1., y) * (1. - sky);
          float lace = threads(vec2(r.x * 2.6, r.y * 2.2 + N.x) + vec2(up.x * 3., 0.), uT * .9, 6.); c += (hi * .4 + lo * .9) * lace * (.05 + .4 * glow) * (1. - .6 * y);
          c = mix(c, hi * .62 + lo * .5 + .03, sky * .62); c += (hi * .8 + .2) * rim * .75;       // the surface from below, and its far rim
          c += (hi * .75 + .3) * (1. - smoothstep(.006, .012 + px * 1.5, -h)) * .95;                 // the line where it meets the glass
          c += hi * .22 * smoothstep(.16, 0., -h);
          c += hi * e * .13 + glint * (.006 + .22 * fr);
          gl_FragColor = vec4(tone(c), 1.); }`, { transparent: true }),
      tube: M({ hi, mid: liquid.mid, up: liquid.up }, `uniform vec3 hi, mid, up; void main(){ float wet = step(dot(vP - mid, up), 0.); float s = .55 + .45 * normalize(vN).x; gl_FragColor = vec4(tone(mix(vec3(.9), hi * .8 + .2, wet) * s), mix(.62, .4, wet)); }`, { transparent: true, depthTest: false, depthWrite: false }),
      glass: M({ tex: { value: this.back.texture }, hi, turn: { value: 1 } }, `uniform sampler2D tex; uniform vec3 hi;
        void main(){
          vec3 V = normalize(cameraPosition - vP), F0 = normalize(vN), S = normalize(vS); float e = edge(.022);
          vec3 N = normalize(mix(F0, S, e * .8)); float nv = max(dot(N, V), 0.), f = .05 + .95 * pow(1. - nv, 5.);
          // bend the picture behind; blue bends a little more than red
          vec4 c0 = projectionMatrix * viewMatrix * vec4(vP, 1.); vec2 at = c0.xy / c0.w * .5 + .5; vec3 T = refract(-V, N, 1. / 1.47) + V;
          vec2 o = (viewMatrix * vec4(T, 0.)).xy * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * .5 * uK * 1.15 / c0.w;
          vec3 b = vec3(texture2D(tex, clamp(at + o * .972, .002, .998)).r, texture2D(tex, clamp(at + o, .002, .998)).g, texture2D(tex, clamp(at + o * 1.03, .002, .998)).b);
          b = lin(b); float side = 1. - abs(dot(F0, V)); b *= mix(vec3(1.), mix(uB, vec3(.72), .55) * .9, smoothstep(.25, .95, side) * .62);
          vec3 k = room(reflect(-V, N), .025); k *= mix(.14, .85, smoothstep(.08, .5, side)); vec3 c = b * (1. - f) + k * f;
          if (e > .01) c += e * (.07 + room(reflect(-V, S), .12) * .12); c += pow(side, 3.) * uA * .1; c += vec3(1., .98, .95) * stripes(reflect(-V, F0)) * .2; c += mist() * .2;
          gl_FragColor = vec4(tone(c), 1.); }`),
      gold: (o = {}) => { const u = metal(); Object.assign(u.knurl, { value: o.knurl ? 1 : 0 }); u.shut.value = o.shut || 0;
        return M(u, `uniform vec3 col; uniform float rough, knurl, shut;
        void main(){
          vec3 V = normalize(cameraPosition - vP), N = normalize(vN), S = normalize(vS); float e = edge(.016); N = normalize(mix(N, S, e * .55)); float blur = rough;
          if (knurl > .5 && vO.y > .088 && vO.y < .197) { float a = atan(vO.x, vO.z) * 22., y = vO.y * 56.; vec3 T = normalize(mat3(modelMatrix) * vec3(vO.z, 0., -vO.x)), U = normalize(mat3(modelMatrix) * vec3(0., 1., 0.)); float m = cos(a + y), n = cos(a - y); N = normalize(N + .3 * (T * (m + n) + U * (m - n))); blur = .3; }
          float nv = max(dot(N, V), 0.); vec3 R = reflect(-V, N), F = mix(col, vec3(1.), pow(1. - nv, 5.));
          vec3 k = room(R, blur); k = k / (1. + k * .22);                        // metal shows the lamps, not only their glare
          float low = mix(.3, 1., smoothstep(-.95, .15, N.y)), under = mix(1., .35 + .65 * smoothstep(0., .13, .28 - vO.y), shut);
          float day = mix(.38, 1.2, smoothstep(-.65, .8, dot(N, normalize(SUN)))); vec3 c = F * k * .64 * low * under * day + col * col * (.05 + .16 * max(dot(N, normalize(SUN)), 0.)) * low;
          c += e * F * (.07 + room(reflect(-V, S), .1) * .1) * (.5 + .5 * day) + F * stripes(R) * .75 * day + mist() * .2; gl_FragColor = vec4(tone(c), 1.); }`); },
      shadow: (r, g) => new THREE.ShaderMaterial({ vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `void main(){ gl_FragColor = vec4(${r.toFixed(2)}, ${g.toFixed(2)}, 0., 1.); }`, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }),
    };
  }
  metal(name) { const [c, r] = { guld: ["#ffcd74", .03], silver: ["#eef2f8", .03], koppar: ["#ff9d78", .05], svart: ["#3b3742", .08] }[name]; this.col.value.set(c); this.rough.value = r; }
}

// Turns loose triangles into a body the shaders can light: a normal that is smooth across
// soft bends and hard at cut edges, a rounded normal for the edges themselves, and for every
// corner its distance to the cut edges of its triangle.
export function facets(pos, crease, sharp) {
  const n = pos.length / 3, F = n / 3, ids = new Int32Array(n), seen = new Map(), fn = new Float32Array(F * 3), area = new Float32Array(F);
  for (let i = 0; i < n; i++) { const k = ((Math.round(pos[i * 3] * 2e3) + 8192) * 16384 + Math.round(pos[i * 3 + 1] * 2e3) + 8192) * 16384 + Math.round(pos[i * 3 + 2] * 2e3) + 8192; let id = seen.get(k); if (id === undefined) seen.set(k, (id = seen.size)); ids[i] = id; }
  const V = seen.size, head = new Int32Array(V).fill(-1), next = new Int32Array(n);
  for (let f = 0; f < F; f++) {
    const a = f * 9, ux = pos[a + 3] - pos[a], uy = pos[a + 4] - pos[a + 1], uz = pos[a + 5] - pos[a + 2], vx = pos[a + 6] - pos[a], vy = pos[a + 7] - pos[a + 1], vz = pos[a + 8] - pos[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); area[f] = l / 2;
    if (l > 2e-7) { fn[f * 3] = x / l; fn[f * 3 + 1] = y / l; fn[f * 3 + 2] = z / l; for (let j = 0; j < 3; j++) { const i = f * 3 + j; next[i] = head[ids[i]]; head[ids[i]] = i; } }
  }
  const dot = (f, g) => fn[f * 3] * fn[g * 3] + fn[f * 3 + 1] * fn[g * 3 + 1] + fn[f * 3 + 2] * fn[g * 3 + 2];
  const normal = new Float32Array(n * 3), soft = new Float32Array(n * 3), ed = new Float32Array(n * 3).fill(9), round = new Float32Array(V * 3), cc = Math.cos(crease), cs = Math.cos(sharp);
  // a rounded normal counts each direction once, not once per triangle
  for (let v = 0; v < V; v++) { const list = []; let x = 0, y = 0, z = 0; for (let i = head[v]; i >= 0; i = next[i]) { const f = (i / 3) | 0; if (!list.some((g) => dot(f, g) > .995)) { list.push(f); x += fn[f * 3]; y += fn[f * 3 + 1]; z += fn[f * 3 + 2]; } } const l = Math.hypot(x, y, z) || 1; round[v * 3] = x / l; round[v * 3 + 1] = y / l; round[v * 3 + 2] = z / l; }
  for (let i = 0; i < n; i++) {
    const f = (i / 3) | 0, v = ids[i]; let x = 0, y = 0, z = 0;
    for (let j = head[v]; j >= 0; j = next[j]) { const g = (j / 3) | 0; if (dot(f, g) > cc) { x += fn[g * 3]; y += fn[g * 3 + 1]; z += fn[g * 3 + 2]; } }
    const l = Math.hypot(x, y, z); for (let k = 0; k < 3; k++) { normal[i * 3 + k] = l ? [x, y, z][k] / l : fn[f * 3 + k]; soft[i * 3 + k] = round[v * 3 + k]; }
  }
  for (let f = 0; f < F; f++) { if (area[f] < 1e-7) continue;
    for (let j = 0; j < 3; j++) {
      const a = f * 3 + j, b = f * 3 + (j + 1) % 3, c = f * 3 + (j + 2) % 3; let cut = false;
      for (let i = head[ids[a]]; i >= 0 && !cut; i = next[i]) { const g = (i / 3) | 0; if (g !== f && dot(f, g) < cs && (ids[g * 3] === ids[b] || ids[g * 3 + 1] === ids[b] || ids[g * 3 + 2] === ids[b])) cut = true; }
      const len = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]);
      if (cut && len > 1e-5) { ed[a * 3 + j] = 0; ed[b * 3 + j] = 0; ed[c * 3 + j] = (2 * area[f]) / len; }
    } }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [["position", pos], ["normal", normal], ["soft", soft], ["ed", ed]]) g.setAttribute(k, new THREE.BufferAttribute(v, 3)); return g;
}
