# music/cpc

The Prelude in C major, BWV 846, of J. S. Bach on the Amstrad CPC platform (`CPCPlatform`): the `AY` chip of the library at 1 MHz through a `ChipStream`: channels A, B and C are the bass, the second note and the figure; the decay is written into the level registers every frame.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
