# music/snes

The Prelude in C major, BWV 846, of J. S. Bach on the Super Nintendo platform (`SNESPlatform`): rendered ahead into PCM (`PCMSample`, 32 kHz) the way the S-DSP works: a 64-sample looped wave, a 14-bit pitch per note, eight voices, envelopes and the echo. Not a model of the chip — svision has none yet.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
