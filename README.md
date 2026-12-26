# Uga Studios website

Static site with a 3D layer (three.js). `npm install`, then `npm run build` writes the finished site to `docs/`, the folder GitHub Pages serves. `npm start` builds and serves it at http://localhost:4321.

- `site.config.mjs`: live address, custom domain, email and social links.
- `src/films.mjs`: the three films: story beats, stills, making-of text and credits.
- `src/pages.mjs`: every other page and all its words.
- `src/set.js`: the 3D film set (rooftop, city, kite, bus, festival lights) and the camera positions each page uses.
- `src/logo.mjs`: the logo and tab icon.
- `src/site.js`: menu, film player and the note-to-shot-list demo (simple rules, no AI).
- `src/style.css`: white, black and sky blue (#4db1ea). Font: Host Grotesk (Open Font License).
- `src/img/`: stills from our own films, in black and white. Only the pen keeps its blue.
