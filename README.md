# Nell & the Moon in the Well

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/MyoungHaSong/moon-in-the-well/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/MyoungHaSong/moon-in-the-well/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A small, complete point-and-click adventure about Nell Wick, a lamplighter in a town whose moon has fallen into its well. Three painted scenes, four townsfolk, an inventory puzzle chain, remembered kindnesses, an original music-box phrase, and an ending.

Serve `game/` with any static HTTP server and open `index.html` in a desktop browser. No build step, dependencies, downloads, or external requests. All art is drawn by the game itself.

Click people to talk and choose a reply beside their words. Click an inventory object and then its destination. Number keys select items; Escape puts them away. H offers a gentle hint, J opens the notebook, and M toggles music. Progress saves locally when the browser permits it. The notebook offers a confirmed restart. After the ending, “Stay a little longer” lets you revisit the town, inspect its familiar places and ask each neighbour about tomorrow without restarting the puzzles.

`game/src/story.js` owns the puzzles and remembered dialogue; `scenes.js` owns the interactive scene layout; `scene-renderer.js` combines the original paintings and characters; `main.js` binds the UI; `sound.js` plays the original phrase. `paint/` contains the brushwork and original scene art. `vendor/makefun-game.ts` is the unmodified competition dossier library.

The browser playthrough in `tools/playtest.mjs` uses Playwright installed outside the game. It solves the actual UI, verifies memory, persistence, keyboard controls and every post-ending conversation and prop at three viewport sizes, checks essential text at the judge's size, rejects console errors and external requests, and captures four real screenshots. `main.ts` copies the static game and screenshots and generates the deterministic dossier.

MIT licensed. Original game authored in recorded GJC sessions for make.fun.
