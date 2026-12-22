# music/arcade

The Prelude in C major, BWV 846, of J. S. Bach on the arcade platform (`ArcadePlatform`): the `AY` chip of the library at 1.536 MHz through a `ChipStream`: the bass shaped by the hardware envelope of the chip, the other notes alternating on channels B and C.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
