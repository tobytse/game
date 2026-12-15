# Memory Knight

Memory Knight is a mobile-first study RPG with 221 concepts in 30 collections. Answer a concept twice in a row to capture it, then answer its Escape Challenge after ten intervening rounds to conquer it. Settings includes the Focus Collection, progress screens, optional Time Attack, audio and graphics controls, and local JSON backups.

## Play

Open [Memory Knight on GitHub Pages](https://tobytse.github.io/game/). On iPhone, open the game in Safari, tap **Share → Add to Home Screen**, then tap **Add**. Load the game online once to cache the production build for offline play. Progress stays in browser storage. Export a JSON backup from Settings to transfer progress across browsers or devices.

## Cantonese reading game

Open [熊貓識字](https://tobytse.github.io/game/kids/) directly or from Memory Knight settings. Let your child read the single character aloud. Tap **識讀** to earn a star, or **唔識讀** to hear the character and an example in Cantonese. Use **再聽一次** to replay it. Characters that need practice appear again later. The game uses no microphone.

The book opens 275 characters in 18 groups. Choose entire groups, individual characters or **重溫錯字** to practise missed readings. The gear sets the next round to 5, 10 or 15 characters. Three consecutive independent successes mark a character as learned. The browser saves reading progress separately from Memory Knight.

Tap **換怪獸** or the star counter to see the nine monsters. The purple dragon is available from the start. New monsters join at 5, 10, 20, 35, 50, 75, 100 and 150 lifetime stars. Stars from earlier games count. Choose **即刻上場** to play with a new monster or **遲啲先** to keep the current one. Switching costs no stars and leaves the current reading round in place.

To start over, open **家長設定 → 重設學習進度** and choose **確認重設**. This clears reading records, stars and monster unlocks in this browser, then starts a fresh round with the purple dragon. Character selections, round length, sound preferences and Memory Knight progress stay intact.

Each example uses recorded syllables from Cameron Wong’s Ekho Cantonese voice. The [audio licence](public/kids/cantonese-license.txt) and [source recordings and build script](public/kids/cantonese-source.zip) are distributed with the game under GPL v2. The Hong Kong character shapes come from a subset of [Noto Sans CJK HK Bold](public/kids/font-license.txt).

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
