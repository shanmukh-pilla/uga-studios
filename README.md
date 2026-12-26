# Uga Studios website

Static site with a 3D layer (three.js). `npm install`, then `npm run build` writes the finished site to `docs/`, the folder GitHub Pages serves. `npm start` builds and serves it at http://localhost:4321.

- `site.config.mjs`: live address, custom domain, email and social links.
- `src/films.mjs`: the three films: story beats, stills, making-of text and credits.
- `src/pages.mjs`: every other page and all its words.
- `src/shapes.js`: the 3D objects (kite, notebook, sparkler, camera...). Each is a cloud of grains plus an outline.
- `src/engine.js`: the beach, the grains and how scrolling moves between scenes.
- `src/site.js`: menu, film player and the note-to-shot-list demo (simple rules, no AI).
- `src/style.css`: black, white and one blue (#2f6bff). Font: Host Grotesk (Open Font License).
- `src/img/`: stills from our own films, in black and white. Only the pen keeps its blue.
