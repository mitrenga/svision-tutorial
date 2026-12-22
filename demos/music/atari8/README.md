# music/atari8

The Prelude in C major, BWV 846, of J. S. Bach on the Atari 8-bit platform (`Atari8Platform`): the `POKEY` model of the library through a `ChipStream`: `AUDCTL = $78` joins the channels into two 16-bit pairs at the chip clock; pair 3+4 holds the bass, pair 1+2 plays every other note.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
