# WOO! Arcade

A one-button wrestling scene built with Canvas and Web Audio. The site runs entirely in a browser. Its art and audio ship with the project.

## Run locally

From the repository root, run `python -m http.server 8348 --bind 127.0.0.1 --directory site` and open [the app](http://127.0.0.1:8348/). Pick another port if the preview is already running. For a single file you can open without a server, run `python build.py` and open `WOO.html`. Python 3.10 or later is sufficient. No packages or API keys are required.

## Controls

Tap the gold button or press Space. Up to three quick taps form a combo. Hold to sustain a Woo for up to three seconds. A release fades the sound over 210 milliseconds, within the maximum. The speaker button controls both the voice and crowd. Browsers that block autoplay start the crowd after your first interaction.

## Animation

The resting stance cycles through four drawn breathing frames. The first entrance starts after 4.5 seconds of inactivity. The full rotation includes the performers, a pec flex, necklace reveal, hair sweep, aviators and keys, and a watch pose. Flair rests for ten seconds between routines. Using the button interrupts the current act. Reduced motion skips the idle routines.

- `site/art.js` draws the arena, lighting, title, and character frames.
- `site/moves.js` draws the group sequence, shoulder dance, and swinging key fob.
- `site/game.js` contains the input rules, animation timeline in seconds, audio mix and envelopes.
- `site/index.html` and `site/style.css` define the screen and controls.
- `site/*.png` contains the arena and sprite sheets adapted from the supplied image and original generated artwork.
- `site/shout.mp3` contains three short calls and a sustained sample. The voice is a generated performance. `site/stadium.wav` is a thirty-second stereo crowd loop. Both use ElevenLabs source audio.

## Review changes

Run `node tests/check.mjs` with Node 22 or later. It exercises all six timelines and checks sprite bounds, tap and hold behavior, and crowd duration. Open `tests/poses.html` in a browser to compare the frames. Run `python build.py` after changes to refresh the portable file.

The shoulder movement follows the alternating forward and back isolation described by [La Dans](https://ladansfitness.com/basic-movements/) and [London Belly Dance](https://www.londonbellydance.com/more-belly-dance-moves-beyond-the-hips/).
