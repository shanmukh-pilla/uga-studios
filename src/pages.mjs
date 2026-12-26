import { films } from './films.mjs';
import { email, social } from '../site.config.mjs';

export const mark = '<svg viewBox="0 0 96 98" aria-hidden="true"><path fill="currentColor" d="M44 94C20 94 4 78 4 54V4C28 4 44 20 44 44Z"/><path fill="var(--blue)" d="M52 94V64C52 40 68 24 92 24V54C92 78 76 94 52 94Z"/></svg>';
const arrow = '<svg class="ar" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg>';
const more = (href, text) => `<a class="more" href="${href}">${text}${arrow}</a>`;
const img = (r, n, alt, cls = '') => `<img src="${r}img/${n}.webp" alt="${alt}" loading="lazy" width="1200" height="${n[0] === 'k' ? 510 : 676}"${cls && ` class="${cls}"`}>`;
const data = (o) => Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => ` data-${k}="${v}"`).join('');
const pose = { kite: { tilt: 0 }, notebook: { tilt: -0.75, turn: 0.2 }, sparkler: {}, reel: { turn: 0.55, tilt: 0.15 }, camera: { turn: -0.45, tilt: 0.08 } };

const services = [
  ['Films and TV', 'Short films, series, ads and music videos, from the first page to the final cut.'],
  ['Branding and design', 'Names, logos, posters, thumbnails and the rules that keep them consistent.'],
  ['Marketing and content', 'Video and posts for YouTube and Instagram, planned by the month and made to be watched.'],
  ['Animation and generative AI', 'Title sequences, animated stories and AI-made shots, directed by people.'],
  ['Creative websites', 'Sites that tell a story in 3D, like this one.'],
];
const tools = [
  ['Write', 'A phone app for writers. Catch an idea the moment it arrives, then grow it into a script.'],
  ['Plan', 'Turn the script into scenes, shots and shooting days that the whole crew can see.'],
  ['Make', 'Creative tools for storyboards, visuals, sound and edits, in the same place as the story.'],
  ['Share', 'Cut the film into trailers, posters and posts, ready for every channel.'],
];

const closing = (r, scene = true) => `
<section class="close"${scene ? ' data-shape="sand"' : ''} id="contact"><div class="pad" data-pad aria-hidden="true"></div>
  <div class="in"><h2>What’s your story?</h2><p class="hint">Write it in the sand. The tide will take it, so send it to us too.</p>
  <a class="btn" href="mailto:${email}">Email us</a><p class="mail">${email}</p></div></section>`;

export const home = (r) => `
<section class="hero" data-shape="sand" data-write="1"><div class="in"><h1>We make films, and the tools to make them.</h1>
  <p>Uga Studios is a studio for film, design and creative technology.</p>
  <p class="cap">Our first name, as we wrote it in the sand at the start of Kibo.</p></div></section>
<div id="films">${films.map((f, i) => `
<section class="beat" data-shape="${f.shape}"${data({ side: i % 2 ? -1 : 1, ...pose[f.shape] })}><div class="copy${i % 2 ? ' right' : ''}">
  <h2>${f.title}</h2><p class="big">${f.line}</p><p class="meta">${f.year}, ${f.length} minutes, ${f.language}</p>${more(`${r}films/${f.slug}/`, 'Enter the story')}</div></section>`).join('')}</div>
<section class="beat" data-shape="camera"${data({ side: 1, ...pose.camera })}><div class="copy"><h2>Then life got busy, and the films stopped.</h2>
  <p class="big">The love for it didn’t. We designed posters, cut videos and built brands for other people. Uga Studios brings it all under one roof.</p></div></section>
<section class="white" data-cover><div class="in"><div class="head"><h2>A studio for everything around a story</h2><p>Hire us for one piece, or hand us the whole thing.</p></div>
  <div class="rows">${services.map(([a, b]) => `<a href="${r}studio/"><h3>${a}</h3><p>${b}</p>${arrow}</a>`).join('')}</div>
  <figure class="quote"><blockquote>“They excel in both designing and storytelling across various video formats.”</blockquote><figcaption>Prasad Koribilli, Out of the Box EA</figcaption></figure></div></section>
<section class="tech" data-cover><div class="in"><div class="head"><h2>From a thought to a shot list</h2><p>We are designing software that carries a film from first note to final post. Try the idea below: change the note and watch the plan change.</p></div>
  ${desk(r)}${more(`${r}technology/`, 'See what we are building')}</div></section>
<section class="ent" data-cover><div class="in two"><h2>For companies that need a studio every month</h2><div><p class="big">One team for your films, campaigns and content, and custom tools for the way your people work.</p>${more(`${r}enterprise/`, 'Uga for enterprise')}</div></div></section>
${closing(r)}`;

function desk(r) {
  return `<div class="desk" data-desk data-root="${r}"><div class="note"><label for="note">Your note</label><textarea id="note" rows="8" spellcheck="false">A boy draws two eyes on a paper kite in his bedroom. Morning light from the window wakes the kite up. On the rooftop he lets it fly. The string breaks and the kite is gone.</textarea>
  <p class="small">One sentence becomes one scene.</p></div>
  <div class="plan"><div class="tabs" role="tablist" aria-label="Views">${['Script', 'Shots', 'Shoot plan'].map((t, i) => `<button role="tab" id="t${i}" aria-controls="view" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${t}</button>`).join('')}</div><div id="view" role="tabpanel" aria-labelledby="t0" tabindex="0"></div>
  <p class="small">This is a working sketch that follows simple rules. The product is still being designed.</p></div></div>`;
}

export const film = (f, r) => {
  const next = films[(films.indexOf(f) + 1) % films.length];
  return `
<section class="beat title" data-shape="${f.shape}"${data({ side: 1, ...pose[f.shape] })}><div class="copy"><h1>${f.title}</h1>${f.telugu ? `<p class="te" lang="te">${f.telugu}</p>` : ''}
  <p class="big">${f.line}</p><p class="meta">${f.english ? f.english + '. ' : ''}${f.year}, ${f.length} minutes, ${f.language}</p><a class="btn" href="#watch">Watch the film</a></div></section>
${f.beats.map((b) => `<section class="beat" data-shape="${b.shape}"${data({ side: b.side, tilt: b.tilt, turn: b.turn, gain: b.gain, size: b.size, back: b.back ? 1 : null })}><div class="copy${b.side < 0 ? ' right' : ''}"><h2>${b.h}</h2><p class="big">${b.p}</p>${b.still ? img(r, b.still, b.alt, 'still') : ''}</div></section>`).join('')}
<section class="watch" id="watch" data-cover><div class="in"><div class="screen" data-video="${f.videos[0][1]}">${img(r, f.still, f.alt)}<a class="play" href="https://www.youtube.com/watch?v=${f.videos[0][1]}" aria-label="Play ${f.title}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15l13-7.500z"/></svg></a></div>
  <div class="links">${f.videos.map(([t, id]) => more(`https://www.youtube.com/watch?v=${id}`, t + ' on YouTube')).join('')}</div></div></section>
<section class="white" data-cover><div class="in making"><div><h2>${f.making.h}</h2><p class="big">${f.making.p}</p></div>${img(r, f.making.still, f.making.alt)}
  <dl>${f.credits.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
<a class="next" href="${r}films/${next.slug}/" data-cover>${img(r, next.still, '')}<span><small>Next film</small><b>${next.title}</b>${arrow}</span></a>`;
};

const top = (shape, h, p, extra = '') => `<section class="beat title" data-shape="${shape}"${data({ side: 1, ...pose[shape] })}><div class="copy"><h1>${h}</h1><p class="big">${p}</p>${extra}</div></section>`;
const list = (rows) => `<div class="rows flat">${rows.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>`;

export const studio = (r) => `${top('camera', 'The studio', 'Film people who also design, animate and build. You talk to the ones doing the work.')}
<section class="white" data-cover><div class="in"><div class="head"><h2>What we do</h2></div>${list(services)}</div></section>
<section class="tech" data-cover><div class="in"><div class="head"><h2>How a project runs</h2></div>${list([['Listen', 'You tell us what people should feel or do. We ask questions until it fits in one sentence.'], ['Write', 'Every job starts as a page of writing, even a logo. You approve it before we make anything.'], ['Make', 'We design, shoot, animate or build, and show you rough work early.'], ['Release', 'We deliver every size and format, and plan what to post after launch.']])}</div></section>${closing(r)}`;

export const technology = (r) => `${top('notebook', 'Every film starts as a note', 'We are building the software we wanted when we made our own films. It is in design now.')}
<section class="white" data-cover><div class="in"><div class="head"><h2>One place for the whole production</h2><p>Four parts that share the same story, so nothing is typed twice.</p></div>${list(tools)}</div></section>
<section class="tech" data-cover><div class="in"><div class="head"><h2>Try the idea</h2><p>Change the note. The script, shots and shoot plan follow.</p></div>${desk(r)}</div></section>
<section class="ent" data-cover><div class="in two"><h2>Write, direct or edit?</h2><div><p class="big">Tell us what slows you down. We are looking for filmmakers and writers to test the first version.</p><a class="btn" href="mailto:${email}">Email us</a><p class="mail">${email}</p></div></div></section>${closing(r)}`;

export const enterprise = (r) => `${top('reel', 'A studio on your side, every month', 'For companies, agencies and production houses that need steady work, not a one-off.')}
<section class="white" data-cover><div class="in"><div class="head"><h2>Three ways to work with us</h2></div>${list([['Monthly studio', 'A fixed amount of film, design and content each month, with one person to talk to.'], ['Production partner', 'We join your team for a film, series or campaign and handle the parts you don’t have people for.'], ['Custom tools', 'Software and AI workflows built around how your team writes, shoots, edits and publishes.']])}</div></section>${closing(r)}`;

export const lost = (r) => `${top('sky', 'This page flew away', 'The address may have changed.', more(r || './', 'Go to the home page'))}`;

export const nav = [['Films', '#films'], ['Studio', 'studio/'], ['Technology', 'technology/'], ['Enterprise', 'enterprise/']];
export const footer = (r) => `<footer data-cover><div class="in"><a class="logo" href="${r || './'}">${mark}Uga Studios</a><nav aria-label="Films">${films.map((f) => `<a href="${r}films/${f.slug}/">${f.title}</a>`).join('')}</nav><nav aria-label="Company">${nav.slice(1).map(([t, h]) => `<a href="${r}${h}">${t}</a>`).join('')}<a href="mailto:${email}">Contact</a></nav><nav aria-label="Social">${social.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav></div></footer>`;
