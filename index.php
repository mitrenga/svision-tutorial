<?php
/**
 * The shell of the svision tutorial: the topics down the left, the platforms
 * as a row of buttons under them, the chosen demo running in an iframe on
 * the right. A demo is a complete svision application of its own in
 * demos/<topic>/<platform>/ (index.php, app/, config/), so the shell only
 * frames it. A topic has a variant for some platforms only; the platform
 * chosen stays when the topic changes (and is remembered in the browser),
 * falling back to the topic's first platform. On a narrow screen the list
 * hides behind the menu button. ?demo=<topic>&platform=<platform> picks a
 * demo so a link can be shared; clicking changes the iframe and the
 * address without reloading the page.
 */

$platforms = [
  'zx'       => 'ZX Spectrum',
  'c64'      => 'Commodore 64',
  'cpc'      => 'Amstrad CPC',
  'atari8'   => 'Atari 8-bit',
  'vga'      => 'VGA',
  'terminal' => 'Terminal',
  'snes'     => 'Super Nintendo',
  'arcade'   => 'Arcade',
  'vector'   => 'Vector',
  'webgl2'   => '3D (WebGL2)',
  'adaptive' => 'Adaptive',
];

$topics = [
  ['id' => 'helloworld', 'title' => 'Hello world',
   'blurb' => 'The smallest possible svision application: one platform, one model, one text entity in the machine\'s font. The skeleton every project starts from.',
   'platforms' => ['zx', 'c64', 'cpc', 'atari8', 'vga', 'terminal', 'snes', 'arcade', 'vector', 'webgl2', 'adaptive']],
  ['id' => 'demo', 'title' => 'Demo',
   'blurb' => 'The whole layer of one platform on a single screen — not a game, a place to see what the platform can do.',
   'blurbs' => [
     'zx'       => 'The ZX Spectrum layer on one screen: attributes and colour clash, the border, the beeper, sprites over the video RAM — the common ground of the Spectrum remakes.',
     'c64'      => 'The Commodore 64 layer: the text screen with screen codes and Color RAM, the Char ROM, the border, hardware sprites and the SID.',
     'cpc'      => 'The Amstrad CPC layer: the video memory of a 464 in the three modes of the gate array, the 27 colours on 16 pens, the firmware\'s character set, the border and a sprite drawn by XOR.',
     'atari8'   => 'The Atari 400/800/XL/XE layer: the ANTIC display list over 64 KB, GTIA colours of a PAL 800XL, player/missile graphics.',
     'vga'      => 'The VGA layer of the DOS remakes: mode 13h video RAM, the 256-colour palette, the 4:3 picture, samples.',
     'terminal' => 'The terminal platform on the 15IE-00-013 of Tetris 1984, a VT52 on a serial line at 9600 baud — the host sends bytes, the firmware draws them; KOI-7 Latin and Cyrillic, cursor addressing, tabs, the bell, the status line and the keyboard with the host\'s echo.',
     'snes'     => 'The Super Nintendo layer: the PPU in mode 1 over VRAM, CGRAM and OAM, sprites with the per-line limits, brightness inside the frame.',
     'arcade'   => 'The raster arcade layer: scaling, the bezel, the colour overlay and the display styles of the cabinet.',
     'vector'   => 'The vector (SVG) platform: a display list of lines with beam intensity, the test picture, the vector fonts — the ground of Asteroids and Battlezone.',
     'webgl2'   => 'The 3D platform: a scene without DOM rendered by WebGL2 — lit cube, sphere and cylinder over a grid, with a 2D overlay.',
     'adaptive' => 'The platform of the library\'s own games: the logical desktop follows the window instead of a fixed machine screen.',
   ],
   'platforms' => ['zx', 'c64', 'cpc', 'atari8', 'vga', 'terminal', 'snes', 'arcade', 'vector', 'webgl2', 'adaptive']],
  ['id' => 'sprite', 'title' => 'Sprite',
   'blurb' => 'One sprite in the middle of the desktop: a grid of characters, one per pixel, and a palette that gives each its colour. The same size on every platform — three quarters of the screen across.',
   'blurbs' => [
     'zx'       => 'One sprite in the middle of the desktop: the logo of the ZX Spectrum as a grid of characters, one per pixel, in the colours of the machine. Drawn pixel by pixel — the attribute cells of the real screen do not bind it.',
     'c64'      => 'One sprite in the middle of the desktop: the logo of the Commodore 64 as a grid of characters, one per pixel, in the 16 colours of the VIC-II. The library\'s free sprite, not one of the chip\'s eight.',
     'cpc'      => 'One sprite in the middle of the desktop: the badge of the Amstrad CPC as a grid of characters, one per pixel, in the colours of the gate array.',
     'atari8'   => 'One sprite in the middle of the desktop: the Atari logo as a mono sprite — a grid that marks its pixels, painted in one register value of GTIA on the blue of Graphics 0.',
     'vga'      => 'One sprite in the middle of the desktop: a lettering whose grid of characters runs through the 24 hues of the BIOS\'s default palette, with a shadow in the dark ring.',
     'terminal' => 'One sprite in the middle of the screen: a terminal draws characters, but its screen is a raster of dots all the same — a mono lettering in the green of the tube, doubled across because a dot is twice as tall as wide.',
     'snes'     => 'One sprite in the middle of the desktop: a lettering in 15-bit colours as the console\'s CGRAM holds them, the four letters in the colours of the pad\'s buttons.',
     'arcade'   => 'One sprite in the middle of the cabinet\'s screen: a lettering in three bands of colour, as strips of film on the glass coloured an early game.',
     'vector'   => 'No pixels on an XY monitor: an object is a display list, the lines the beam draws — here a lettering of the Atari vector font, three quarters of the screen across.',
     'webgl2'   => 'A sprite in 3D: the same grid of characters, but every run of pixels is a box — a plate of bricks at the origin, turned a little so its depth shows.',
     'adaptive' => 'One sprite in the middle of a desktop that follows the window: a lettering with a shadow, centred again on every resize.',
   ],
   'platforms' => ['zx', 'c64', 'cpc', 'atari8', 'vga', 'terminal', 'snes', 'arcade', 'vector', 'webgl2', 'adaptive']],
  ['id' => 'music', 'title' => 'Music',
   'blurb' => 'One piece on every platform: the Prelude in C major, BWV 846, from the Well-Tempered Clavier of J. S. Bach, each time played by what the machine has — a beeper, a sound chip, a sample, a bell. Space, Enter or a tap starts and stops it.',
   'blurbs' => [
     'zx'       => 'The prelude on the beeper, played as the title screen of Manic Miner plays its tune: one loop with two byte counters that both flip the one bit of port $FE — every note twice, a hair apart, XORed. The counters are whole passes of the loop, so the top notes are a little out of tune and the lowest bass sounds an octave up.',
     'c64'      => 'The prelude on the SID 6581: the bass a triangle on voice 1, the held second note and the figure two pulses of different widths, each with its own envelope from the chip.',
     'cpc'      => 'The prelude on the AY-3-8912 at 1 MHz: the three channels are the three voices of the piece, the decay of every note written to the level registers frame by frame.',
     'atari8'   => 'The prelude on POKEY: the four 8-bit channels joined into two 16-bit ones clocked by the machine clock, because an 8-bit divider is out of tune — one pair holds the bass, the other plays the rest.',
     'vga'      => 'The prelude on the AdLib card of a DOS machine: the OPL2, nine channels of two-operator FM — one patch on all of them, the figure going round seven channels so that its notes ring into each other.',
     'terminal' => 'A terminal has no music, only a bell: the host types the prelude as note names in its tempo, a bar per line, and rings BEL at the start of every bar.',
     'snes'     => 'The prelude the way the console\'s sound unit works: one short looped sample played at a pitch of its own for every note, eight voices, an envelope and the echo — rendered ahead into PCM, the library has no S-DSP model yet.',
     'arcade'   => 'The prelude on the AY-3-8910 of an arcade board: the bass on the chip\'s hardware envelope, the other notes taking turns on two channels so that each rings two steps.',
     'vector'   => 'The prelude on POKEY as the vector cabinets had it, here at 1.512 MHz: two 16-bit pairs of channels, one for the bass and one for the rest; the text is drawn by the beam.',
     'webgl2'   => 'The prelude as a harpsichord from the oscillator handler, and the bar in 3D: a column for every note of the bar, as tall as the note is high, the sounding one lit.',
     'adaptive' => 'The prelude from a recording — Kimiko Ishizaka\'s, from her Open Well-Tempered Clavier: no chip to imitate and no notes — an Opus file the browser decodes and the sample handler plays, with the course of the sound drawn across the desktop and the played part lit.',
   ],
   'platforms' => ['zx', 'c64', 'cpc', 'atari8', 'vga', 'terminal', 'snes', 'arcade', 'vector', 'webgl2', 'adaptive']],
];

$topicIds = array_column($topics, 'id');
$topicId = isset($_GET['demo']) && in_array($_GET['demo'], $topicIds, true) ? $_GET['demo'] : $topicIds[0];
$topic = $topics[array_search($topicId, $topicIds, true)];
$platformId = isset($_GET['platform']) && in_array($_GET['platform'], $topic['platforms'], true) ? $_GET['platform'] : $topic['platforms'][0];
// The shell's version, from version.js as in the applications (svision reads
// app/version.js the same way): it goes to the shell's own files as ?ver=, so
// a browser holding them under the server's long expiry takes the new ones
// once the version changes. The demos version their files themselves.
$version = preg_match("/Version\s*=\s*'([^']+)'/", (string)@file_get_contents(__DIR__.'/version.js'), $m) ? $m[1] : 'unknown';
$ver = '?ver='.rawurlencode($version);

$shellJSON = json_encode(['platforms' => $platforms, 'topics' => $topics, 'topic' => $topicId, 'platform' => $platformId], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>svision tutorial</title>
  <meta name="description" content="Demos of the svision library, each on the platforms it supports: ZX Spectrum, Commodore 64, Amstrad CPC, Atari 8-bit, VGA, a serial terminal, Super Nintendo, arcade, vector, 3D and adaptive.">
  <link rel="icon" href="favicon.ico<?= $ver ?>">
  <link rel="stylesheet" href="shell.css<?= $ver ?>">
</head>
<body>
  <header class="top">
    <button class="menu-button" id="menuButton" type="button" aria-label="Menu" aria-controls="sidebar" aria-expanded="false">
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    </button>
    <a class="brand" href="./">svision tutorial</a>
    <span class="current" id="currentTitle"></span>
  </header>

  <nav class="sidebar" id="sidebar" aria-label="Demos">
    <ul class="demo-list" id="demoList">
<?php foreach ($topics as $t): ?>
      <li><a href="?demo=<?= $t['id'] ?>" data-topic="<?= $t['id'] ?>"<?= $t['id'] === $topicId ? ' class="active" aria-current="page"' : '' ?>>
        <span class="title"><?= htmlspecialchars($t['title']) ?></span>
        <span class="platform"><?= count($t['platforms']) ?> platform<?= count($t['platforms']) == 1 ? '' : 's' ?></span>
      </a></li>
<?php endforeach; ?>
    </ul>
    <div class="platforms" id="platformBar" role="group" aria-label="Platform">
<?php foreach ($platforms as $id => $label): ?>
      <button type="button" data-platform="<?= $id ?>"<?= $id === $platformId ? ' class="active" aria-pressed="true"' : ' aria-pressed="false"' ?>><?= htmlspecialchars($label) ?></button>
<?php endforeach; ?>
    </div>
  </nav>
  <div class="backdrop" id="backdrop"></div>

  <main class="content">
    <div class="info" id="info">
      <p class="blurb" id="blurb"></p>
      <button class="tool" id="sourceButton" type="button" aria-label="Source files" aria-haspopup="dialog" data-tip="Source files">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <a class="tool" id="openLink" href="#" target="_blank" rel="noopener" aria-label="Open on its own" data-tip="Open on its own">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a>
    </div>
    <div class="frame">
      <iframe id="demoFrame" title="Demo" allow="gamepad; fullscreen" src="demos/<?= $topicId ?>/<?= $platformId ?>/"></iframe>
    </div>
  </main>

  <dialog class="sources" id="sourceDialog" aria-labelledby="sourceTitle">
    <header class="sources-top">
      <span class="sources-title" id="sourceTitle"></span>
      <button class="tool" id="sourceClose" type="button" aria-label="Close">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
    </header>
    <div class="sources-body">
      <nav class="sources-tree" id="sourceTree" aria-label="Files"></nav>
      <section class="sources-file">
        <div class="sources-path" id="sourcePath"></div>
        <div class="sources-view" id="sourceView" tabindex="0"></div>
      </section>
    </div>
  </dialog>

  <script>window.shell = <?= $shellJSON ?>;</script>
  <script src="sourceHighlight.js<?= $ver ?>"></script>
  <script src="shell.js<?= $ver ?>"></script>
</body>
</html>
