# cpcdemo

Minimal demo of the Amstrad CPC platform of the **svision** library — the
ground the CPC version of Pyjamarama stands on. It is not a game and has no
original to measure against; it is a sandbox where the CPC layer can be seen.

What it shows:

1. **Power-on** (`CPCBootModel`) — the blue border and paper, the bright
   yellow banner of the 464's firmware and BASIC 1.0, `Ready`, the cursor,
   `run"cpcdemo`, `Press PLAY then any key:`, `Loading CPCDEMO block 1`.
   Skipped with Escape, Enter, Space or a tap.
2. **The three modes** (`DemoModel`, `CPCVideoRAM`) — the same 16 KB of
   video memory as 160x200 with 16 pens, 320x200 with 4 and 640x200 with 2;
   `M` (or a tap) steps the mode and the screen is written again in it.
3. **The pens and the 27 colours** — every pen of the mode with its number,
   the name of its colour and a block of it; `G` steps the colour of the
   paper (pen 0), `I` of the ink (pen 1), `C` cycles the colours of the
   other pens, the palette animation of the machine.
4. **The firmware's character set** (`CPCFonts8x8`) written into the video
   memory glyph by glyph, 20, 40 or 80 to a row.
5. **The border** — `B` steps its colour, `F` flashes it the way a tape
   loader did.
6. **A sprite by XOR** — the machine has no hardware sprites; the ball is
   XORed into the video memory and out again every frame, as the games did.
7. `R` switches the machine off and on again.

No sound: the demo has no audio manager (the AY chip of the library runs at
1 MHz on this machine).

## Running

Like every svision project: the directory is served by PHP (`index.php` →
`app/svision/php/main.php`), `config/config.php` has `$devMode = true`, so the
sources in `app/` are loaded directly. No bundle (`svtool build`) is needed.

## Checking without a browser

```
node ../../../../svision/tools/checkcpc.mjs
```

runs the DOM-free part of the platform (colours, the character set, the
video memory in its three modes, text) and drives the boot model against a
stand-in application; it reports the number of checks and differences.

## What is where

| file | what it does |
|---|---|
| `app/appPlatform.js` | `new CPCPlatform({width: 320, height: 200, minimalBorder: 16})` |
| `app/mainApp.js` | the firmware's font as `fonts.cpcFonts8x8`, `setModel('BootModel' | 'DemoModel')` |
| `app/demoModel.js` | the test screen in three modes, keys, pens, the border and the ball |
| `app/main.js` | identical in every project (R-002) — do not edit locally |

The design of the whole CPC layer is in `DESIGN-cpc.md`, the decision in
`DECISIONS.md` (R-066).
