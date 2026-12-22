# svision-tutorial

*svision tutorial and demos — one example, more platforms.*

The tutorial and the demos of the **svision** library in one place: a page with the topics down
the left, a row of platform buttons under them, and the chosen demo running on
the right. A demo is a complete svision application of its own in
`demos/<topic>/<platform>/` (`index.php`, `app/`, `config/`, `app/svision` a
symlink to the shared checkout), exactly as the former separate projects were;
the shell (`index.php`, `shell.css`, `shell.js`) only frames it in an iframe.
A topic has a variant for some platforms; the platform chosen stays when the
topic changes and is remembered in the browser. On a narrow screen the list
hides behind the menu button. `?demo=<topic>&platform=<platform>` picks a demo
so a link can be shared.

Topics: `helloworld` (all eleven platforms), `sprite` (one sprite in the middle of
the desktop — the logo of the machine where `sources/logo/` has one, a lettering
elsewhere; the grids are made by `tools/mksprites.mjs`), `music` (one piece on all
eleven platforms, each time played by what the machine has — see below), `demo` (the former zxdemo,
c64demo, atari8demo, vgademo, snesdemo, arcadedemo, vectordemo, webgl2demo and
adaptivedemo, plus a terminal and an Amstrad CPC demo written here, as its eleven platforms).

## Running

Serve the directory over PHP (as every project here, the demos need
`app/svision/php/main.php`); each demo has `config/config.php` with
`$devMode = true`, so its sources are served as they are and nothing is
built. To run a demo on its own open `demos/<topic>/<platform>/`.

## Adding a demo

Put the application in `demos/<topic>/<platform>/` with
`app/svision -> ../../../../../svision` and add the topic (or the platform to
the topic's list) in `$topics` in `index.php`; a platform-specific blurb goes
to `blurbs`.

## The sprites

`node tools/mksprites.mjs [--preview <dir>] [platform ...]` writes
`demos/sprite/<platform>/app/spriteData.js`: it renders the logo
(`sources/logo/<platform>.svg`) or a lettering of its own with `rsvg-convert`,
classes every pixel by the picture's few colours and samples the grid, so
there are no blends. Every sprite is three quarters of its desktop wide and
3.1 to 4.1 times as wide as tall on the screen; the width (`WIDTH`), the range
of shapes (`RATIO`) and the colours are at the top of the tool. Needs
`rsvg-convert` and ImageMagick.

## The music

The topic `music` plays the Prelude in C major, BWV 846, of J. S. Bach. The score
is written once, as note names, in `tools/mkmusic.mjs`; `node tools/mkmusic.mjs`
writes the same `app/musicData.js` into every `demos/music/<platform>/` (549 notes
in three voices — the bass, the held second note and the figure — 35 bars,
a sixteenth is 11 frames of 1/50 s, 125 s in all). Each platform arranges it in
its own `app/preludeTune.js`:

| platform | what plays |
|---|---|
| `zx` | the beeper, by the two-counter loop of Manic Miner's title tune: every note XORed with itself a hair lower |
| `c64` | SID: triangle and two pulses |
| `cpc` | AY at 1 MHz, a channel per voice |
| `atari8`, `vector` | POKEY, two 16-bit pairs of channels |
| `vga` | OPL2 (AdLib), nine FM channels |
| `arcade` | AY, the bass on the hardware envelope |
| `snes` | a looped sample with pitch, envelope and echo, rendered into PCM |
| `terminal` | nothing — the host types the notes and rings the bell each bar |
| `webgl2` | a harpsichord from the oscillator handler |
| `adaptive` | a recording: an Opus file through the sample handler, its waveform on the screen |

`node tools/mktune.mjs <recording> [--bitrate <kb/s>] [--stereo]` encodes a recording
(MP3 or anything ffmpeg reads) into `demos/music/adaptive/assets/prelude.opus`,
24 kb/s mono unless told otherwise. The recording there is Kimiko Ishizaka's, from
her *Open Well-Tempered Clavier* (Navona Records 2015), released for free use — CC0 by
the project, CC BY 4.0 in the listing of IMSLP, where the lossless file comes from
(<https://imslp.org/wiki/Prelude_and_Fugue_in_C_major,_BWV_846_(Bach,_Johann_Sebastian)>);
see `demos/music/adaptive/README.md`.

`node tools/checkmusic.mjs [-v] [platform ...]` plays every arrangement without
a browser — the chip tunes voice by voice through `ChipStream` and the chip
model of the library — and measures the pitch of every note against the score
(within 8 cents; 10 on the CPC, whose divider at 1 MHz is that coarse; 25 on the
ZX, whose counters are whole passes of a loop — measured with the first counter alone).

## Server

The project needs a host of its own: the demos sit two levels deep
(`/demos/<topic>/<platform>/`) and each is an application with its own rewrite to
`index.php`. Two nginx configurations are in `nginx/`:

- `tutorial.sampledev.com` — a sample for a development server; the header lists what to
  replace (host name, checkout path, certificate, PHP-FPM socket) and how to install it.
- `tutorial.svision.place` — the production server, `https://tutorial.svision.place/`.

## Licence

CC BY-NC-SA 4.0 — see [LICENSE.md](LICENSE.md).
