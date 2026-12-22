# music/c64

The Prelude in C major, BWV 846, of J. S. Bach on the Commodore 64 platform (`C64Platform`): the `SID` model of the library through a `ChipStream`: a triangle for the bass, two pulse voices for the second note and the figure, the envelopes are the chip's own ADSR.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
