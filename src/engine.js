// The 3D layer behind every page: sand on a beach at night, and one cloud of grains
// that becomes each object of the story as the visitor scrolls.
import * as THREE from 'three';
import { shape, EYE, PEN } from './shapes.js';

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
// Motions: 1 sand, 2 tail, 3 eye white, 4 pen, 5 spark, 6 wheel, 7 passing city, 8 ink, 9 pupil, 10 falling light, 11 dust, 12/13 reels
const ANIM = `
uniform float uTime,uWrite,uDir,uBlink; uniform vec2 uLook;
vec2 rot(vec2 p,vec2 c,float a){p-=c;return c+vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));}
vec2 penAt(float u){float q=min(u,.9999)*${PEN.rows}.;float f=fract(q);return vec2(mix(${PEN.x0},${PEN.x1},f),${PEN.y0}-floor(q)*${PEN.dy}+sin(f*60.)*.045*sin(f*17.));}
vec3 anim(vec3 p,vec4 k,out float a){a=1.;int id=int(k.z+.5);
 if(id==2){p.x+=sin(uTime*2.2+p.y*2.4)*.16*k.w;p.z+=sin(uTime*1.7+p.y*2.)*.2*k.w;}
 else if(id==3){vec2 d=p.xy-vec2(sign(p.x)*${EYE.x},${EYE.y});if(length(d-uLook*.1)<${EYE.pupil}||abs(d.y)>.32*uBlink)a=0.;}
 else if(id==9){p.xy+=uLook*.1;a=uBlink>.6?1.:0.;}
 else if(id==4){vec2 t=penAt(uWrite);p.xy+=t;p.z+=.2*sin(abs(t.x)*1.7);}
 else if(id==8){a=step(k.w,uWrite);}
 else if(id==5){float f=fract(uTime*.55*uDir+k.w);float e=1.-pow(1.-f,3.);p*=e;p.y-=f*f*.7;a=(1.-f)*1.2;}
 else if(id==6){p.xy=rot(p.xy,vec2(0),uTime*.5*uDir);}
 else if(id==7){p.x=mod(p.x-uTime*.55+3.2,6.4)-3.2;a=p.x<-2.48||p.x>2.48?(p.z<-1.?1.:0.):1.;}
 else if(id==10){float f=fract(uTime*.22*uDir);a=.55+.9*smoothstep(.3,0.,abs(k.w-f*1.3));}
 else if(id==11){p+=vec3(sin(uTime*.13+k.w*40.),cos(uTime*.1+k.w*70.),0.)*.5;a=.35+.5*sin(uTime*.6+k.w*90.);}
 else if(id==12){p.xy=rot(p.xy,vec2(-.72,1.12),-uTime*.7);}
 else if(id==13){p.xy=rot(p.xy,vec2(.42,1.02),-uTime*.85);}
 return p;}`;

// "UGA FILMS", traced from the shot of the beach that opens Kibo (1211 x 681 px)
const WRITING = [
  [[158, 270], [150, 330], [147, 390], [153, 440], [172, 490], [212, 516], [252, 498], [283, 455], [297, 385], [300, 310], [303, 245]],
  [[436, 285], [410, 268], [372, 278], [336, 315], [316, 365], [314, 405], [328, 440], [360, 457], [388, 442], [401, 405], [398, 378]], [[338, 372], [382, 361], [428, 364], [434, 372], [431, 440], [428, 520]],
  [[440, 488], [466, 410], [496, 325], [523, 255], [538, 360], [549, 500]], [[462, 403], [500, 397], [540, 391]],
  [[669, 262], [671, 360], [667, 474]], [[666, 292], [696, 271], [745, 269]], [[672, 373], [700, 366], [722, 354]],
  [[746, 314], [748, 456]], [[795, 321], [794, 400], [806, 455], [828, 467], [848, 455], [853, 390], [852, 322]], [[853, 330], [858, 370], [878, 402], [905, 365], [930, 325], [934, 400], [938, 478]],
  [[1046, 346], [1010, 331], [978, 350], [979, 378], [1012, 402], [1040, 425], [1040, 455], [1008, 476], [940, 484]],
];
const RX = 15, RZ = 10, CW = 1500, CH = 1000;
const ease = (t) => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;

export async function start(canvas, { root, scenes, still }) {
  const phone = innerWidth < 760, calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = phone ? 26000 : 62000;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.setClearColor('#000'); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 80);

  /* the beach */
  const sand = document.createElement('canvas'); sand.width = CW; sand.height = CH;
  const sc = sand.getContext('2d'), tex = new THREE.CanvasTexture(sand); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const wipe = () => { sc.globalCompositeOperation = 'source-over'; sc.fillStyle = '#000'; sc.fillRect(0, 0, CW, CH); tex.needsUpdate = true; };
  const brush = document.createElement('canvas'); brush.width = brush.height = 128; // red is the groove, green the sand pushed up beside it
  { const b = brush.getContext('2d'), im = b.createImageData(128, 128), sm = (a, c, v) => ease(clamp((v - a) / (c - a)));
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const d = Math.hypot(x - 63.5, y - 63.5) / 62, o = (y * 128 + x) * 4; im.data[o] = 255 * sm(0.52, 0.06, d); im.data[o + 1] = 255 * sm(1, 0.5, d); im.data[o + 3] = 255; }
    b.putImageData(im, 0, 0); }
  const stamp = (x, y, r = 1) => { sc.globalCompositeOperation = 'lighten'; const w = 56 * r * (0.94 + Math.random() * 0.12); sc.drawImage(brush, x - w / 2, y - w / 2, w, w); };
  const drag = (a, b, r) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let i = 1; i <= n; i++) stamp(mix(a[0], b[0], i / n), mix(a[1], b[1], i / n), r); tex.needsUpdate = true; };
  wipe();
  const flow = []; // the writing as one long list of dots, so it can be written over time
  for (const st of WRITING) {
    const pts = st.map(([x, y]) => { let u = (x - 605) / 1211 * 11, v = (y - 380) / 1211 * 11; if (phone) { const f = x > 600; u += f ? -2.28 : 2.3; v += f ? 1.3 : -1.25; } return [(u / RX + 0.5) * CW, (v / RZ + 0.5) * CH]; });
    const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), n = Math.ceil(c.getLength() / 5);
    for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); flow.push([p.x, p.y]); }
  }
  let written = 0;
  const write = (to) => { for (; written < Math.min(flow.length, to); written++) stamp(...flow[written], 0.92); tex.needsUpdate = true; };

  const U = { uTime: { value: 0 }, uWrite: { value: 1 }, uDir: { value: 1 }, uBlink: { value: 1 }, uLook: { value: new THREE.Vector2() } };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(44, 34).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: U.uTime, tH: { value: tex }, uOp: { value: 1 }, uPx: { value: 1 }, uTide: { value: -4 }, uWash: { value: -4 }, uHold: { value: new THREE.Vector2(9, 9) } },
    vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;varying vec3 w;uniform sampler2D tH;uniform float uTime,uOp,uTide,uWash,uPx;uniform vec2 uHold;${NOISE}
    float shore(float x){return fbm(vec2(x*.55,uTime*.05))*1.5-.75+sin(x*.7+uTime*.35)*.16;}
    float height(vec2 p){p+=(vec2(vn(p*9.),vn(p*9.+40.))-.5)*.055+(vec2(vn(p*30.),vn(p*30.+40.))-.5)*.022;vec2 uv=vec2(p.x/${RX}.+.5,.5-p.y/${RZ}.);vec2 g=texture2D(tH,uv).rg*step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
      float keep=smoothstep(uWash-.15,uWash+.25,p.y-shore(p.x));g*=keep;
      return -g.r*.15+g.g*(1.-g.r)*.06*(.6+.8*vn(p*7.));}
    float bumps(vec2 p){return fbm(p*.9)*.16+fbm(p*vec2(3.,5.)+4.)*.035+vn(p*24.)*.009+vn(p*60.)*.005;}
    void main(){vec2 p=w.xz;float e=.013;
      float h0=height(p)+bumps(p),hx=height(p+vec2(e,0.))+bumps(p+vec2(e,0.)),hz=height(p+vec2(0.,e))+bumps(p+vec2(0.,e));
      vec3 n=normalize(vec3((h0-hx)/e,1.3,(h0-hz)/e));
      vec3 moon=normalize(vec3(-.55,.5,-.75)),sky=normalize(vec3(.7,.45,.3));
      float gr=h21(floor(p*95.)),fade=smoothstep(.02,.004,fwidth(p.x));
      float lit=max(0.,dot(n,moon));
      vec3 c=vec3(.93,.95,1.)*pow(lit,1.55)*(.5+.42*mix(.5,gr,fade));
      c+=vec3(.10,.24,.72)*max(0.,dot(n,sky))*.2;
      c+=step(.9965,gr)*fade*vec3(.8,.9,1.)*(.4+.6*sin(uTime*1.5+gr*9e3));
      float s=p.y-shore(p.x),wet=smoothstep(uWash+.9,uWash-.1,s);c*=1.-.62*wet;
      float d=uTide-s; // the water, and its lace of foam
      if(d>0.){float depth=smoothstep(0.,3.4,d);
        vec2 q=vec2(p.x*.8+fbm(p*1.4)*.9,p.y*5.5-uTime*.35);float r1=vn(q*1.6)+vn(q*3.7+uTime*.2)*.6+vn(q*8.+3.)*.3;
        vec3 sea=mix(c*.75+vec3(.02,.05,.13),vec3(.004,.012,.045),depth);
        sea+=vec3(.16,.34,.95)*pow(smoothstep(.75,1.75,r1),3.5)*(.25+.55*depth);
        float lace=smoothstep(.055,.0,abs(fbm(p*2.1+vec2(0.,uTime*.12))-.47))*smoothstep(3.2,.2,d)*.62;
        float lip=smoothstep(.3,.0,d)*(.55+.45*vn(p*16.+uTime*.4));
        c=sea+vec3(.86,.92,1.)*(lace*.75+lip);}
      float v=smoothstep(9.5,2.5,length((p-vec2(0.,.4))*vec2(uHold.x>8.?.86:1.,1.)));
      float y=gl_FragCoord.y/uPx;c*=1.2*mix(.2,1.,smoothstep(.12,.56,y));gl_FragColor=vec4(c*v,uOp);}` }));
  scene.add(ground);

  /* the grains */
  const P = { ...U, uT: { value: 0 }, uSize: { value: 1 }, uMA: { value: new THREE.Matrix4() }, uMB: { value: new THREE.Matrix4() }, uBlue: { value: new THREE.Color().setRGB(0.2, 0.44, 1) }, uWind: { value: 1 }, uGain: { value: 1 } };
  const names = [...new Set(scenes.map((s) => s.shape))], bank = {};
  await Promise.all(names.map(async (n) => { const s = await shape(n, root); bank[n] = { ...s.build(N), lines: outline(s.lines) }; }));
  const geo = new THREE.BufferGeometry(), attr = {};
  for (const [k, n] of [['position', 3], ['kA', 4], ['pB', 3], ['kB', 4]]) geo.setAttribute(k, (attr[k] = new THREE.BufferAttribute(new Float32Array(N * n), n)));
  geo.setAttribute('seed', new THREE.BufferAttribute(Float32Array.from({ length: N }, Math.random), 1));
  const grains = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: P, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 kA,kB;attribute vec3 pB;attribute float seed;uniform float uT,uSize,uWind;uniform mat4 uMA,uMB;varying vec2 vK;${ANIM}
    void main(){float a,b;vec3 A=(uMA*vec4(anim(position,kA,a),1.)).xyz,B=(uMB*vec4(anim(pB,kB,b),1.)).xyz;
      float t=smoothstep(seed*.38,.62+seed*.38,uT),go=sin(t*3.14159);
      vec3 p=mix(A,B,t);float s=seed*62.;
      p+=go*uWind*vec3(sin(p.y*1.7+s*.15+uTime*.4)*.9+.5,sin(p.x*1.3+s*.11)*.55+go*.5,cos(p.x*1.1+p.y+s*.1)*1.1);
      vK=vec2(mix(kA.x,kB.x,t),mix(kA.y*a,kB.y*b,t)*(1.+go*1.6));
      if(kA.z>.5&&kA.z<1.5)vK.y*=smoothstep(0.,.35,uT)*.8;if(kB.z>.5&&kB.z<1.5)vK.y*=1.-smoothstep(.65,1.,uT)*.9;
      vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=vK.y<.01?0.:uSize*(.7+seed*.7)/-m.z;}`,
    fragmentShader: `varying vec2 vK;uniform vec3 uBlue;uniform float uGain;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,d);gl_FragColor=vec4(mix(vec3(1.),uBlue,vK.x)*vK.y*a*uGain,1.);}` }));
  grains.frustumCulled = false; scene.add(grains);

  function outline(list) {
    if (!list.length) return null; const p = [], k = [], u = [];
    for (const l of list) for (let i = 1; i < l.pts.length; i++) for (const j of [i - 1, i]) { p.push(...l.pts[j]); k.push(l.blue, l.op, l.id, l.k * l.u[j]); u.push(l.u[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('kA', new THREE.Float32BufferAttribute(k, 4)); g.setAttribute('u', new THREE.Float32BufferAttribute(u, 1));
    const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: { ...U, uIn: { value: 0 }, uM: { value: new THREE.Matrix4() }, uBlue: P.uBlue }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 kA;attribute float u;uniform mat4 uM;varying vec3 v;${ANIM}void main(){float a;vec3 p=anim(position,kA,a);v=vec3(kA.x,kA.y*a,u);gl_Position=projectionMatrix*modelViewMatrix*uM*vec4(p,1.);}`,
      fragmentShader: 'varying vec3 v;uniform float uIn;uniform vec3 uBlue;void main(){if(v.z>uIn*1.02)discard;gl_FragColor=vec4(mix(vec3(.95),uBlue*1.15,v.x)*v.y*.8*min(1.,uIn*2.),1.);}' }));
    m.frustumCulled = false; m.visible = false; scene.add(m); return m;
  }

  /* where things stand: beside the words on a wide screen, above them on a phone */
  const tmp = new THREE.Object3D(); let W, H, wide;
  function pose(s, t, out) {
    tmp.position.set(0, 0, 0); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1);
    if (s.shape !== 'sand') {
      const side = s.side ?? 1, fit = wide ? 1 : clamp((W / H) * 1.02, 0.42, 0.8);
      tmp.position.set(wide ? side * 2.05 * Math.min(1, W / H / 1.6) : 0, wide ? 0.05 : 1.0, 0); tmp.scale.setScalar((s.size ?? 1) * fit);
      const mx = look.x, my = look.y, w = calm ? 0 : 1;
      tmp.rotation.set((s.tilt ?? 0) - my * 0.1, (s.turn ?? 0) + mx * 0.16 + Math.sin(t * 0.4) * 0.06 * w, (s.roll ?? 0) + Math.sin(t * 0.7) * 0.03 * w);
      if (s.shape === 'kite') { tmp.position.y += Math.sin(t * 0.9) * 0.09 * w + 0.25 * tmp.scale.x; tmp.rotation.z += Math.sin(t * 0.6) * 0.07 * w; }
    }
    tmp.updateMatrix(); out.copy(tmp.matrix);
  }
  function size() {
    W = innerWidth; H = innerHeight; wide = W > 760 && W / H > 1; gl.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.6 : 1.75)); gl.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix(); P.uSize.value = gl.getDrawingBufferSize(new THREE.Vector2()).y * (phone ? 0.021 : 0.0205);
    ground.material.uniforms.uPx.value = gl.domElement.height; ground.material.uniforms.uHold.value.x = wide ? 9 : 1;
  }
  addEventListener('resize', size); 

  /* pointer: the kite looks at it, and it writes in the sand */
  const look = new THREE.Vector2(), aim = new THREE.Vector2(); let last = null, wroteAt = -99, moved = -99, own = false;
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0)), hit = new THREE.Vector3();
  function pointer(e, pen) {
    aim.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2); moved = clock();
    if (!pen || cur.sandiness < 0.9) { last = null; return; }
    ray.setFromCamera(aim, cam); if (!ray.ray.intersectPlane(plane, hit)) return;
    const q = [(hit.x / RX + 0.5) * CW, (hit.z / RZ + 0.5) * CH];
    if (last) { drag(last, q, 0.72); wroteAt = clock(); own = true; } last = q;
  }
  const pad = document.querySelector('[data-pad]');
  addEventListener('pointermove', (e) => pointer(e, pad ? pad.contains(e.target) && (e.pointerType === 'mouse' || e.buttons) : false), { passive: true });
  addEventListener('pointerup', () => { last = null; }); addEventListener('pointerdown', (e) => { last = null; pointer(e, pad && pad.contains(e.target)); });

  /* scrolling */
  const cur = { s: 0, sandiness: 1 };
  const centers = () => scenes.map((s) => { const r = s.el.getBoundingClientRect(); return (r.top + r.bottom) / 2 + scrollY; });
  function where() {
    const y = scrollY + H / 2, c = centers(); if (y <= c[0]) return 0;
    for (let i = 0; i < c.length - 1; i++) if (y < c[i + 1]) return i + clamp((y - c[i]) / (c[i + 1] - c[i]));
    return c.length - 1;
  }
  let pair = '', t0 = performance.now(), frozen = null; const clock = () => frozen ?? (performance.now() - t0) / 1000;
  const eye = new THREE.Vector3(), at = new THREE.Vector3(), M = [new THREE.Matrix4(), new THREE.Matrix4()];
  const view = (s) => (s.shape === 'sand' ? (wide ? [[0, 7.4, 6.3], [0, 0, 0.55]] : [[0, 13.4, 7.4], [0, 0, 1.5]]) : [[0, 0, 9], [0, 0, 0]]);
  let wave = -1e9;

  function frame() {
    const t = clock(), dt = frozen == null ? 1 : 0, S = where(); U.uTime.value = t; cur.s = S;
    const i = Math.min(Math.floor(S), scenes.length - 1), j = Math.min(i + 1, scenes.length - 1), f = S - i, A = scenes[i], B = scenes[j];
    const T = ease(clamp((f - 0.26) / 0.5)), key = i + '>' + j;
    if (key !== pair) { pair = key; const a = bank[A.shape], b = bank[B.shape]; attr.position.array.set(a.pos); attr.kA.array.set(a.info); attr.pB.array.set(b.pos); attr.kB.array.set(b.info); for (const k in attr) attr[k].needsUpdate = true; }
    // looking: follow the pointer, or wander when there is none
    if (t - moved > 5 && !calm) aim.set(Math.sin(t * 0.5) * 0.8, Math.sin(t * 0.8) * 0.45);
    look.lerp(aim, dt ? 0.07 : 1); U.uLook.value.copy(look); if (look.length() > 1) U.uLook.value.normalize();
    const bl = (t % 4.6) / 0.22; U.uBlink.value = bl < 1 && !calm ? Math.abs(bl * 2 - 1) : 1;
    U.uWrite.value = calm ? 0.93 : clamp(((t % 11) / 9) * 1.0); U.uDir.value = (T > 0.5 ? B : A).back ? -1 : 1;
    pose(A, t, M[0]); pose(B, t, M[1]); P.uMA.value.copy(M[0]); P.uMB.value.copy(M[1]); P.uT.value = i === j ? 0 : f < 0.26 ? 0 : clamp((f - 0.26) / 0.5); P.uWind.value = calm ? 0.25 : 1;
    P.uGain.value = mix(A.gain ?? 0.62, B.gain ?? 0.62, T);
    for (const n of names) if (bank[n].lines) bank[n].lines.visible = false;
    for (const [s, m, v] of [[A, M[0], 1 - clamp((f - 0.2) / 0.16)], [B, M[1], i === j ? 0 : clamp((f - 0.66) / 0.24)]]) { const l = bank[s.shape].lines; if (l && v > 0.01 && !(s === B && A === B)) { l.visible = true; l.material.uniforms.uIn.value = v; l.material.uniforms.uM.value.copy(m); } }
    const [ea, la] = view(A), [eb, lb] = view(B), c = ease(clamp((f - 0.3) / 0.5));
    eye.set(...ea.map((v, q) => mix(v, eb[q], c))); at.set(...la.map((v, q) => mix(v, lb[q], c)));
    cam.position.copy(eye); cam.position.x += look.x * 0.18; cam.lookAt(at);
    // the sea: it waits at the top of the frame, and washes the writing away as the story starts
    const g = (A.shape === 'sand' ? 1 - clamp((f - 0.34) / 0.3) : 0) + (B.shape === 'sand' && i !== j ? clamp((f - 0.5) / 0.4) : 0), G = ground.material.uniforms;
    cur.sandiness = g; ground.visible = g > 0.001; G.uOp.value = g;
    const rest = (wide ? -2.75 : -3.7) + (calm ? 0 : Math.sin(t * 0.45) * 0.22); let tide = rest;
    if (A.shape === 'sand' && i === 0) { tide = mix(rest, 7.5, ease(clamp((f - 0.08) / 0.32))); G.uWash.value = tide; }
    else if (own) { if (wave < 0 && t - wroteAt > 7) wave = t; if (wave > 0) { const q = (t - wave) / 7; const up = Math.sin(clamp(q) * Math.PI); tide = mix(rest, 7.5, ease(up)); G.uWash.value = Math.max(G.uWash.value, tide); if (q >= 1) { wave = -1; own = false; wipe(); G.uWash.value = rest; } } else G.uWash.value = rest; }
    else G.uWash.value = rest;
    G.uTide.value = tide;
    if (scenes[0].shape === 'sand' && scenes[0].write) { if (i === 0) { if (written < flow.length) write(calm ? 1e9 : (t - 0.5) * (flow.length / 3.4)); } else if (written && !own && wave < 0 && i > 1) { wipe(); written = 0; } }
    gl.render(scene, cam);
  }
  size(); addEventListener('load', size);
  let running = false; const covers = [...document.querySelectorAll('[data-cover]')], hidden = () => covers.some((c) => { const r = c.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; });
  const loop = () => { if (!running) return; if (!hidden()) frame(); requestAnimationFrame(loop); };
  const awake = () => { const on = !document.hidden && !still; if (on && !running) { running = true; loop(); } else if (!on) running = false; };
  document.addEventListener('visibilitychange', awake); frame(); awake();
  return { frame: (t) => { frozen = t; size(); frame(); }, draw: drag, scenes };
}
