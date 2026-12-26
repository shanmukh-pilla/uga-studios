import { start } from './set.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.body.dataset.root;

/* header */
const head = $('header'), burger = $('#burger');
const menu = (on) => { head.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); };
burger.addEventListener('click', () => menu(!head.classList.contains('open')));
head.addEventListener('click', (e) => { if (e.target.closest('nav a')) menu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
const bar = () => head.classList.toggle('on', scrollY > 20); addEventListener('scroll', bar, { passive: true }); bar();

/* films: play in the page, or fall back to the YouTube link */
for (const s of $$('.screen')) $('.play', s).addEventListener('click', (e) => {
  if (!/^https?:$/.test(location.protocol) || document.body.hasAttribute('data-preview')) return;
  e.preventDefault(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${s.dataset.video}?autoplay=1&rel=0`; f.title = 'Film'; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; s.replaceChildren(f);
});

/* the writing desk: one sentence becomes one scene */
const PLACES = [[/bedroom/i, 'BEDROOM', 0], [/kitchen/i, 'KITCHEN', 0], [/class|school/i, 'CLASSROOM', 0], [/office/i, 'OFFICE', 0], [/caf[eé]|tea stall/i, 'TEA STALL', 1], [/\bbus\b/i, 'BUS', 0], [/train/i, 'TRAIN', 0], [/car\b/i, 'CAR', 0], [/roof|terrace/i, 'ROOFTOP', 1], [/beach|sea\b|sand/i, 'BEACH', 1], [/street|road|market/i, 'STREET', 1], [/forest|woods|jungle/i, 'FOREST', 1], [/field|farm|village/i, 'VILLAGE', 1], [/sky|rain|river|mountain|hill/i, 'OUTDOORS', 1], [/window|door|house|home|room/i, 'HOUSE', 0]];
const TIMES = [[/night|midnight|moon|dark/i, 'NIGHT'], [/morning|dawn|sunrise/i, 'MORNING'], [/evening|dusk|sunset/i, 'EVENING']];
const SIZES = [['Close-up', 'M130 200c0-70 20-120 70-120s70 50 70 120', 'M200 30a46 52 0 1 1-.1 0'], ['Wide shot', 'M0 130h400M185 130l8-34h14l8 34', 'M200 80a8 9 0 1 1-.1 0'], ['Medium shot', 'M140 170c0-50 24-74 60-74s60 24 60 74', 'M200 38a24 28 0 1 1-.1 0'], ['Over the shoulder', 'M-10 170c0-80 40-96 90-90 40 6 50 50 50 90M250 170c0-40 14-60 36-60s36 20 36 60', 'M60 0a44 46 0 1 1-.1 0M286 62a16 19 0 1 1-.1 0']];
const kibo = ['k-eye', 'k-wake', 'k-sky', 'k-reel'];
const el = (t, props = {}, ...kids) => { const e = Object.assign(document.createElement(t), props); e.append(...kids); return e; };
function scenesOf(text) {
  let place = null, time = 'DAY';
  return (text.match(/[^.!?\n]+[.!?]*/g) || []).map((s) => s.trim()).filter((s) => /\w|[^\x00-\x7F]/.test(s)).slice(0, 12).map((s, i) => {
    const p = PLACES.find(([re]) => re.test(s)), t = TIMES.find(([re]) => re.test(s)); if (p && !(p[1] === 'HOUSE' && place && !place[2])) place = p; if (t) time = t[1];
    return { n: i + 1, text: s, place: place ? place[1] : 'SOMEWHERE', ext: place ? !!place[2] : false, time, size: i % SIZES.length, secs: Math.max(6, Math.round(s.split(/\s+/).length * 1.6 / 2) * 2) };
  });
}
for (const d of $$('[data-desk]')) {
  const note = $('textarea', d), view = $('#view', d), tabs = $$('[role=tab]', d), first = note.value; let tab = 0;
  const draw = () => {
    const list = scenesOf(note.value), own = note.value !== first; let out;
    if (!list.length) out = [el('p', { className: 'small', textContent: 'Write a sentence to begin.' })];
    else if (tab === 1) out = list.map((s) => el('div', { className: 'sc' }, el('b', { textContent: `${s.n}  ${s.ext ? 'EXT.' : 'INT.'} ${s.place}, ${s.time}` }), el('p', { textContent: s.text })));
    else if (tab === 0) out = [el('div', { className: 'shots' }, ...list.map((s) => {
      const box = el('div'), [name, a, b] = SIZES[s.size];
      if (!own && kibo[s.n - 1]) box.append(el('img', { src: `${d.dataset.root}img/${kibo[s.n - 1]}.webp`, alt: '' }));
      else box.innerHTML = `<svg viewBox="0 0 400 170" fill="none" stroke="#0b0c0e" stroke-width="1.5" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${a}"/><path d="${b}"/>${s.ext ? '<path stroke="#4db1ea" d="M0 128l70-40 60 34 80-52 90 58 50-26 50 26"/>' : '<path stroke="#4db1ea" d="M20 20h80v66H20zM60 20v66M20 53h80"/>'}</svg>`;
      return el('figure', {}, box, el('figcaption', { className: 'small' }, el('span', { textContent: `${s.n}. ${name}, about ${s.secs} seconds` }), s.text)); }))];
    else {
      const by = new Map(); for (const s of list) { const k = s.place + s.time; by.set(k, [...(by.get(k) || []), s]); }
      const row = (t, ...c) => el('tr', {}, ...c.map((x) => el(t, { textContent: x })));
      out = [el('table', {}, el('thead', {}, row('th', 'Where', 'When', 'Scenes', 'On screen')), el('tbody', {}, ...[...by.values()].map((g) => row('td', g[0].place[0] + g[0].place.slice(1).toLowerCase(), g[0].time[0] + g[0].time.slice(1).toLowerCase(), g.map((s) => s.n).join(', '), g.reduce((q, s) => q + s.secs, 0) + ' s'))))];
    }
    view.replaceChildren(...out); view.scrollTop = 0;
  };
  const pick = (i) => { tab = i; tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; }); view.setAttribute('aria-labelledby', tabs[i].id); draw(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (k) { pick((i + k) % 3); tabs[tab].focus(); } }); });
  note.addEventListener('input', draw); draw();
}

/* the 3D set */
for (const st of $$('[data-stage]')) {
  const caps = $$('.cap', st);
  st.addEventListener('shot', (e) => caps.forEach((c, i) => c.classList.toggle('on', caps.length > 1 ? (c.classList.contains('over') ? e.detail.p > 0.84 : Math.abs(e.detail.p - i) < (i ? 0.3 : 0.24)) : true)));
  start($('canvas', st), { stage: st, shots: st.dataset.stage.split(' '), root, still: /[?&]still/.test(location.search) }).then((w) => { window.uga = w; }).catch((e) => { console.warn('3D is off:', e.message); document.body.classList.add('flat'); st.style.setProperty('--n', 0); });
}
