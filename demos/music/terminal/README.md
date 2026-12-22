# music/terminal

The Prelude in C major, BWV 846, of J. S. Bach on the terminal platform (`TerminalPlatform`): a terminal cannot play — the host sends the note names down the line in the tempo of the piece, a bar per line, and a BEL (`$07`) at each bar; the firmware answers with its bell.

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs`; `app/preludeTune.js` arranges it for this platform. No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.
