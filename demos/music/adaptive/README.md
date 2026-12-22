# music/adaptive

The Prelude in C major, BWV 846, of J. S. Bach on the adaptive platform (`AdaptivePlatform`): a recording — `assets/prelude.opus`, fetched and decoded at the first start and played by `AudioSampleHandler`; `app/waveformEntity.js` draws its course, a column a pixel, the played part in another colour. The file is made from a recording by `node tools/mktune.mjs <recording>` (ffmpeg, Opus 24 kb/s mono).

Space, Enter, a click or a tap starts and stops the piece; the screen follows it bar by bar.
The score is `app/musicData.js`, the same file in every platform's demo, written by
`tools/mkmusic.mjs` (here only the title is read from it). No build:
`config/config.php` has `$devMode = true`. One of the music demos of the
`svision-tutorial` project, one per platform.

## The recording

`assets/prelude.opus` is Kimiko Ishizaka's recording of the prelude from her
*Open Well-Tempered Clavier* (Bach: Well-Tempered Clavier, Book 1, Navona
Records 2015, track 1 — 2:43), which she released
for free use: the project calls it public domain (CC0), IMSLP lists the
recording as Creative Commons Attribution 4.0. Source: the lossless file
(FLAC, 96 kHz / 24 bit) from the page of BWV 846 on IMSLP,
<https://imslp.org/wiki/Prelude_and_Fugue_in_C_major,_BWV_846_(Bach,_Johann_Sebastian)>;
the project is at <https://welltemperedclavier.org/>. Here it is re-encoded
(mono, Opus 24 kb/s), otherwise unchanged.
