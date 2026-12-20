# WOO! Arcade

[Play WOO!](https://barknard.github.io/woo-arcade/)

A one-button wrestling scene built with Canvas and Web Audio. The site runs entirely in a browser. Its art and audio ship with the project.

## Run locally

From the repository root, run `python -m http.server 8348 --bind 127.0.0.1 --directory docs` and open [the app](http://127.0.0.1:8348/). Pick another port if the preview is already running. For a single file you can open without a server, run `python build.py` and open `WOO.html`. Python 3.10 or later is sufficient. No packages or API keys are required.

## Publish

GitHub Pages serves the `docs/` folder on `main`. Push changes to that branch to update the game. The portable HTML is a separate local build.

## Controls

Tap the gold button or press Space. Up to three quick taps form a combo. Hold to sustain a Woo for up to three seconds. A release fades the sound over 210 milliseconds, within the maximum. The speaker button controls both the voice and crowd. Browsers that block autoplay start the crowd after your first interaction.

## Animation

A quiet breath lifts the chest and lapels over 1.75 seconds, settles over 2.55 seconds, then pauses briefly. The face, hands and belt stay fixed. After a Woo, two closed-mouth poses lower his arms. The first entrance starts after 4.5 seconds of inactivity. The full rotation includes the performers, a pec flex, necklace reveal, hair sweep, aviators and keys, and a watch pose. Flair rests for ten seconds between routines. Using the button interrupts the current act. Reduced motion skips the idle routines.

- `docs/art.js` draws the arena, lighting, title, and character frames.
- `docs/moves.js` draws the group sequence, shoulder dance, and swinging key fob.
- `docs/game.js` contains the input rules, animation timeline in seconds, audio mix and envelopes.
- `docs/index.html` and `docs/style.css` define the screen and controls.
- `docs/*.png` contains the arena and sprite sheets adapted from the supplied image and original generated artwork.
- `docs/shout.mp3` contains three short calls and a sustained sample. The voice is a generated performance. `docs/stadium.wav` is a thirty-second stereo crowd loop. Both use ElevenLabs source audio.

## Review changes

Run `node tests/check.mjs` with Node 22 or later. It exercises all six timelines and checks sprite bounds, breathing range, tap and hold recovery, and crowd duration. To compare frames, serve the repository root with `python -m http.server 8349 --bind 127.0.0.1` and open [the pose review](http://127.0.0.1:8349/tests/poses.html). Run `python build.py` after changes to refresh the portable file.

The shoulder movement follows the alternating forward and back isolation described by [La Dans](https://ladansfitness.com/basic-movements/) and [London Belly Dance](https://www.londonbellydance.com/more-belly-dance-moves-beyond-the-hips/).
