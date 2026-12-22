# music/vector

The Prelude in C major, BWV 846, of J. S. Bach on the vector platform (`VectorPlatform`): the `POKEY` model of the library at 1.512 MHz through a `ChipStream`, two joined 16-bit pairs as on the Atari; the text is `VectorTextEntity`.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
