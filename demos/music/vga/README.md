# music/vga

The Prelude in C major, BWV 846, of J. S. Bach on the VGA platform (`VGAPlatform`): the `OPL2Chip` of the library through a `ChipStream`: one two-operator FM patch, channel 0 the bass, 1 the second note, 2-8 the figure in turn, so the notes ring on.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
