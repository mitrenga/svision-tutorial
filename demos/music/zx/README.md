# music/zx

The Prelude in C major, BWV 846, of J. S. Bach on the ZX Spectrum platform (`ZXPlatform`): the `Beeper` chip of the library through a `ChipStream`, fed by the loop of the title tune of Manic Miner — two byte counters that both flip the speaker bit, the first for the note, the second one pass slower, so the two beat; the tune is rows of three bytes (`PreludeTune.data()`). As on the machine, the high notes are up to a quarter of a semitone off and the bass below B2 sounds an octave higher.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
