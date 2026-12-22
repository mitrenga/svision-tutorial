# music/webgl2

The Prelude in C major, BWV 846, of J. S. Bach on the WebGL2 platform (`WebGL2Platform`): a harpsichord made in `AudioOscillatorHandler` (a plucked spectrum, three voices, reverb); the scene shows the bar as columns, one per note, the sounding one white.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
