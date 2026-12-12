# Memory Knight

Memory Knight is a mobile-first study RPG with 159 concepts in 19 collections. Answer a concept twice in a row to capture it, then answer its Escape Challenge after ten intervening rounds to conquer it. Settings includes the Focus Collection, progress screens, optional Time Attack, audio and graphics controls, and local JSON backups.

Choose **Flash Card Mode** from the start screen or Settings to study in sets of up to ten cards. In **Choose Cards**, select whole collections and individual cards in the same deck. **Again** brings the card back later in the set, and **Got It** clears it for that set. The selected mode, deck, and current set are saved alongside independent Challenge Mode progress.

## Play

Open [Memory Knight on GitHub Pages](https://tobytse.github.io/game/). On iPhone, open the game in Safari, tap **Share → Add to Home Screen**, then tap **Add**. Load the game online once to cache the production build for offline play. Progress stays in browser storage. Export a JSON backup from Settings to transfer progress across browsers or devices.

## Develop

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The browser suite serves the built game under `/game/`, including its offline worker. On Linux CI, install browser system dependencies with `npx playwright install --with-deps chromium`. GitHub Actions runs both suites and deploys the build to Pages from `main`.

- `src/questions.js` contains permanent concept IDs, short question directions, and facts from the supplied study notes. Battle and revision questions share the same question bank.
- `src/learning-engine.js` owns the round, combat, cooldown, and mastery rules. Rendering and audio do not modify mastery.
- `src/storage.js` validates backups and maps recognized v13–v16 records by concept name. Original legacy fields and unmatched names are archived. Progress stays anonymous and local.
- `src/combat.js` renders procedural Three.js characters and effects. The CSS arena serves as a 2D fallback.
- `src/audio.js` synthesizes an original arrangement of the traditional public-domain melody Korobeiniki and game sound effects. Safari requires a user gesture before audio can play. Native answer haptics depend on device and OS support.
- `scripts/offline.js` generates a versioned service worker that precaches production assets and uses relative scope so the build works on Pages under `/game/`.

Numbers in the combat display are game mechanics. Some cryptography questions cover historical algorithms. Study material comes from the latest supplied notes. EAL answers use those notes’ shorthand study cues.
