import { films } from './films.mjs';
import { logo } from './logo.mjs';
import { email, social } from '../site.config.mjs';

const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const arrow = '<svg class="ar" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg>';
const playIcon = '<svg class="pl" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2.500 1v10l8-5z"/></svg>';
const more = (href, text) => `<a class="more" href="${href}">${text}${arrow}</a>`;
const img = (r, n, alt, lazy = true) => `<img src="${r}img/${n}.webp" alt="${alt}"${lazy ? ' loading="lazy"' : ''} width="1200" height="${n[0] === 'k' ? 510 : 676}">`;
const icons = {
  film: svg('<rect x="3" y="8.500" width="18" height="12" rx="1.500"/><path d="M3 8.500l17-4.500M7.500 7.300l1.700-2.400M12.500 6l1.700-2.400M8 8.500l-1.500 3M13 8.500l-1.500 3M18 8.500l-1.500 3M3 11.500h18"/>'),
  brand: svg('<circle cx="9" cy="9" r="6"/><rect x="10" y="10" width="11" height="11" rx="1"/>'),
  post: svg('<rect x="6" y="2.500" width="12" height="19" rx="2"/><path d="M10.300 9v6l4.700-3zM10.500 5h3"/>'),
  ai: svg('<path d="M10 4l1.700 5.300L17 11l-5.300 1.700L10 18l-1.700-5.300L3 11l5.300-1.700zM18.500 3v4M16.500 5h4M18.500 16v5M16 18.500h5"/>'),
  site: svg('<rect x="2.500" y="4" width="19" height="16" rx="1.500"/><path d="M2.500 8h19M12 10.500l4 2.200v4L12 19l-4-2.300v-4zM8 12.700l4 2.200 4-2.200M12 15v4"/>'),
  month: svg('<rect x="3" y="4.500" width="18" height="16" rx="1.500"/><path d="M3 9h18M8 2.500v4M16 2.500v4M8 14.500l2.700 2.500 5-5"/>'),
  team: svg('<circle cx="8.500" cy="8" r="3.500"/><path d="M2.500 20c0-4 2.500-6 6-6s6 2 6 6M15.500 4.800a3.500 3.500 0 0 1 0 6.400M17.500 14.500c2.600.700 4 2.500 4 5.500"/>'),
  tools: svg('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
};
const services = [
  ['film', 'Films and TV', 'Short films, series, commercials and music videos, from script to final cut.'],
  ['brand', 'Branding and design', 'Identities, posters, thumbnails and the guidelines that hold them together.'],
  ['post', 'Marketing and content', 'Video and social content for YouTube and Instagram, planned by the month.'],
  ['ai', 'Animation and generative AI', 'Title sequences, animated stories and AI-made shots, directed by people.'],
  ['site', 'Creative websites', 'Interactive 3D sites for films, products and brands.'],
];
const offers = [
  ['month', 'Monthly studio', 'A set amount of film, design and content each month, with one person to talk to.'],
  ['team', 'Production partner', 'We join your team on a film, series or campaign and take on the parts you need covered.'],
  ['tools', 'Custom tools', 'Software and AI workflows built around how your team writes, shoots, edits and publishes.'],
];
const grid = (list) => `<ul class="grid">${list.map(([i, a, b]) => `<li>${icons[i]}<h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>`;
const meta = (f) => `${f.year}<i></i>${f.length} min<i></i>${f.language}`;

const stage = (r, shots, caps) => `<section class="stage" data-stage="${shots.join(' ')}" style="--n:${shots.length - 1}"><div class="view"><canvas aria-hidden="true"></canvas>${caps.join('')}</div></section>`;
const intro = (h, p, extra = '') => `<div class="cap mid on"><h1>${h}</h1><p>${p}</p>${extra}</div>`;

const contact = (r, h = 'Have a story, a brand or an idea?') => `
<section class="contact" id="contact"><div class="in"><h2>${h}</h2><p class="lead">Tell us what you want to make and when you need it.</p><a class="btn inv" href="mailto:${email}">Email us</a><p class="mail">${email}</p></div></section>`;

export const home = (r) => { const [k, ...rest] = films; return `
${stage(r, ['home', 'monitor'], [
  intro('Films, design and technology from one studio', 'Uga Studios makes original films, builds brands and develops tools for the people who make them.', `<div class="acts"><a class="btn" href="#films">Explore films</a><a class="btn alt" href="#contact">Start a project</a></div>`),
  `<div class="cap over"><h2>${k.title}</h2><p>${k.line}</p><p class="meta">${meta(k)}</p><a class="btn inv" href="${r}films/${k.slug}/">View film</a></div>`])}
<section class="band" id="films"><div class="in"><div class="pair">${rest.map((f) => `<a class="tile" href="${r}films/${f.slug}/">${img(r, f.still, f.alt)}<span><b>${f.title}</b><small>${meta(f)}</small></span></a>`).join('')}</div></div></section>
<section class="band say"><div class="in"><p>We started as Uga Films, a few friends making short films in Visakhapatnam. That is still how we work: <em>the story first, then the camera, the design and the code.</em></p></div></section>
<section class="band flush"><div class="in"><div class="panel black"><div class="head"><h2>What we do</h2>${more(`${r}studio/`, 'Inside the studio')}</div>${grid(services)}</div></div></section>
<section class="band flush"><div class="in"><div class="panel sky"><div class="head"><div><h2>One workspace for the whole production</h2><p>We are designing software that takes a film from the first note to the shoot. Edit the note to see how it works.</p></div>${more(`${r}technology/`, 'Explore technology')}</div>${desk(r)}</div></div></section>
<section class="band"><div class="in"><div class="head"><div><h2>For companies and production houses</h2><p>Ongoing work with one team, instead of a new agency for every job.</p></div>${more(`${r}enterprise/`, 'Explore enterprise')}</div>${grid(offers)}</div></section>
<section class="band quote"><figure class="in"><blockquote>“They excel in both designing and storytelling across various video formats.”</blockquote><figcaption>Prasad Koribilli, Out of the Box EA</figcaption></figure></section>
${contact(r)}`; };

function desk(r) {
  return `<div class="desk" data-desk data-root="${r}"><div class="note"><label for="note">Note</label><textarea id="note" rows="7" spellcheck="false">A boy draws two eyes on a paper kite in his bedroom. Morning light from the window wakes the kite up. On the rooftop he lets it fly. The string breaks and the kite is gone.</textarea><p class="small">Each sentence becomes a scene.</p></div>
  <div class="plan"><div class="tabs" role="tablist" aria-label="Views">${['Shots', 'Script', 'Schedule'].map((t, i) => `<button role="tab" id="t${i}" aria-controls="view" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${t}</button>`).join('')}</div><div id="view" role="tabpanel" aria-labelledby="t0" tabindex="0"></div></div></div>
  <p class="small under">Concept in development. This demo follows simple rules and runs in your browser.</p>`;
}

export const film = (f, r) => {
  const next = films[(films.indexOf(f) + 1) % films.length], [a, b, c] = f.stills;
  return `
${stage(r, f.shots, [`<div class="cap side on"><h1>${f.title}</h1>${f.telugu ? `<p class="te" lang="te">${f.telugu}</p>` : ''}<p>${f.line}</p><p class="meta">${f.english ? f.english + '<i></i>' : ''}${meta(f)}</p><div class="acts"><a class="btn" href="#watch">${playIcon}Watch the film</a></div></div>`,
    ...f.story.map(([h, p], i) => `<div class="cap side${i % 2 ? '' : ' right'}"><h2>${h}</h2><p>${p}</p></div>`)])}
<section class="band" id="watch"><div class="in"><div class="screen" data-video="${f.videos[0][1]}">${img(r, f.still, f.alt)}<a class="play" href="https://www.youtube.com/watch?v=${f.videos[0][1]}" aria-label="Play ${f.title}"><span>${playIcon}</span></a></div>
  <div class="links">${f.videos.map(([t, id]) => more(`https://www.youtube.com/watch?v=${id}`, t + ' on YouTube')).join('')}</div></div></section>
<section class="band flush"><div class="in stills">${img(r, ...a)}${img(r, ...b)}${img(r, ...c)}</div></section>
<section class="band flush"><div class="in"><div class="panel black two"><div><h2>${f.making[0]}</h2><p class="lead">${f.making[1]}</p></div><dl>${f.credits.map(([q, w]) => `<div><dt>${q}</dt><dd>${w}</dd></div>`).join('')}</dl></div></div></section>
<section class="band flush"><div class="in"><a class="tile wide" href="${r}films/${next.slug}/">${img(r, next.still, '')}<span><small>Next film</small><b>${next.title}</b></span></a></div></section>`;
};

const steps = (list) => `<ol class="steps">${list.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>`;
export const studio = (r) => `${stage(r, ['crew'], [`<div class="cap side on"><h1>A studio for everything around a story</h1><p>Filmmakers, designers and developers on one team. You talk to the people doing the work.</p><div class="acts"><a class="btn" href="#contact">Start a project</a></div></div>`])}
<section class="band"><div class="in"><div class="head"><h2>Services</h2></div>${grid(services)}</div></section>
<section class="band flush"><div class="in"><div class="panel black"><div class="head"><h2>How a project runs</h2></div>${steps([['Brief', 'We agree what people should feel or do after seeing the work.'], ['Script', 'Every job starts on paper. You approve the idea before we make anything.'], ['Production', 'We design, shoot, animate or build, and share rough work early.'], ['Release', 'You receive every format you need, with a plan for launch.']])}</div></div></section>${contact(r)}`;

export const technology = (r) => `${stage(r, ['slate'], [`<div class="cap side on"><h1>Tools for people who make films</h1><p>Software for writing, planning and producing, designed by a studio that makes its own films. In development.</p><div class="acts"><a class="btn" href="#demo">Try the demo</a></div></div>`])}
<section class="band" id="demo"><div class="in"><div class="panel sky"><div class="head"><div><h2>From a note to a shot list</h2><p>Edit the note. The shots, script and schedule follow.</p></div></div>${desk(r)}</div></div></section>
<section class="band flush"><div class="in"><div class="head"><h2>What we are building</h2></div>${steps([['Write', 'A mobile app for writers to capture ideas and grow them into scripts.'], ['Plan', 'Scenes, shots and shooting days that the whole crew can follow.'], ['Create', 'Storyboards, visuals, sound and edits, kept with the story.'], ['Publish', 'Trailers, posters and posts for every channel.']])}</div></section>${contact(r, 'Want to test the first version?')}`;

export const enterprise = (r) => `${stage(r, ['high'], [`<div class="cap side on"><h1>Your studio, every month</h1><p>Film, design, content and custom tools for companies, agencies and production houses.</p><div class="acts"><a class="btn" href="#contact">Talk to us</a></div></div>`])}
<section class="band"><div class="in"><div class="head"><h2>Three ways to work with us</h2></div>${grid(offers)}</div></section>${contact(r)}`;

export const lost = (r) => stage(r, ['flight'], [`<div class="cap side on"><h1>Page not found</h1><p>The address may have changed.</p><div class="acts"><a class="btn" href="${r}">Go to the home page</a></div></div>`]);

const nav = [['Films', '#films'], ['Studio', 'studio/'], ['Technology', 'technology/'], ['Enterprise', 'enterprise/']];
export const header = (r, path) => `<header><div class="bar"><button id="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button><nav aria-label="Main">${nav.map(([t, h]) => `<a href="${h[0] === '#' && !path ? h : (r || './') + h}"${path === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><a class="logo" href="${r || './'}">${logo}</a><a class="btn go" href="${/^films|404/.test(path) ? r + '#contact' : '#contact'}">Contact</a></div></header>`;
export const footer = (r) => `<footer><div class="in"><a class="logo" href="${r || './'}">${logo}</a><nav aria-label="Films">${films.map((f) => `<a href="${r}films/${f.slug}/">${f.title}</a>`).join('')}</nav><nav aria-label="Company">${nav.slice(1).map(([t, h]) => `<a href="${r}${h}">${t}</a>`).join('')}</nav><nav aria-label="Social">${social.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav></div></footer>`;
