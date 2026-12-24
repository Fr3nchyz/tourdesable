# Tour de Sable

A static Three.js marble game. No framework and no backend.

- `src/scene.js` holds rendering, input, the physics loop and the menus. `src/race.mjs` defines circuit shapes and turn rules, `src/sand.mjs` rolling and contacts, `src/chantier.mjs` the shovel jumps, `src/records.mjs` medals and ghosts, `src/tour.mjs` the circuit list and Grand Prix.
- Circuits are numbered by position in `routes`. Records are stored by that number, so append new circuits and never reorder them.
- Circuits marked `extra` are Les Fantaisies and must stay out of the Grand Prix.
- Run `npm test` after rule or physics changes and `npm run check:browser` before pushing. A push to `main` deploys to production.
- Design intent is in `docs/FEEL.md`, which was written about the earlier Next.js game. Upcoming circuits are in `docs/FANTAISIES.md`.
