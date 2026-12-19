// begin code

/**
 * The sprite of the demo: 168 x 42 pixels, one character each, '.' for none.
 * Made by tools/mksprites.mjs from a lettering drawn by the tool — change the tool, not this file.
 * R W G: three bands down the height, as the coloured film on the glass of a cabinet.
 */
export const SpriteData = {
  sprite: [
    '......................................................................RRRRRRRR..........................................................................................',
    '..........RRRRRRRRR.............RRRRRRRRRRRRRRRR....................RRRRRRRRRRRR...............RRRRRRRRR..............RRRRRRRRRRRRRRR................RRRRRRRRRRRRRRRRRRR',
    '..........RRRRRRRRR.............RRRRRRRRRRRRRRRRRR................RRRRRRRRRRRRRRRR.............RRRRRRRRR..............RRRRRRRRRRRRRRRRR..............RRRRRRRRRRRRRRRRRRR',
    '.........RRRRRRRRRR.............RRRRRRRRRRRRRRRRRRR..............RRRRRRRRRRRRRRRRRR............RRRRRRRRR..............RRRRRRRRRRRRRRRRRRR............RRRRRRRRRRRRRRRRRRR',
    '.........RRRRRRRRRRR............RRRRRRRRRRRRRRRRRRRR............RRRRRRRRRRRRRRRRRRR...........RRRRRRRRRRR.............RRRRRRRRRRRRRRRRRRRR...........RRRRRRRRRRRRRRRRRRR',
    '.........RRRRRRRRRRR............RRRRRRRRRRRRRRRRRRRR............RRRRRRRRRRRRRRRRRRR...........RRRRRRRRRRR.............RRRRRRRRRRRRRRRRRRRRR..........RRRRRRRRRRRRRRRRRRR',
    '.........RRRRRRRRRRR............RRRRRRRRRRRRRRRRRRRRR..........RRRRRRRRRRRRRRRRRRRR...........RRRRRRRRRRR.............RRRRRRRRRRRRRRRRRRRRR..........RRRRRRRRRRRRRRRRRRR',
    '........RRRRRRRRRRRR............RRRRRRRRRRRRRRRRRRRRR.........RRRRRRRRRRRR..RRRRRRR...........RRRRRRRRRRR.............RRRRRRRRRRRRRRRRRRRRRR.........RRRRRRRRRRRRRRRRRRR',
    '........RRRRRRRRRRRR............RRRRRRR.....RRRRRRRRR.........RRRRRRRRR........RRRR..........RRRRRRRRRRRRR............RRRRRRRRRRRRRRRRRRRRRRR........RRRRRRRRRRRRRRRRRR.',
    '........RRRRRRRRRRRRR...........RRRRRRR......RRRRRRRR........RRRRRRRRR...........RR..........RRRRRRRRRRRRR............RRRRRR.......RRRRRRRRRR........RRRRRRR............',
    '........RRRRRRRRRRRRR...........RRRRRRR.......RRRRRRR........RRRRRRRR.............R..........RRRRRRRRRRRRR............RRRRRR.........RRRRRRRR........RRRRRRR............',
    '.......RRRRRRR.RRRRRR...........RRRRRRR.......RRRRRRR........RRRRRRRR........................RRRRRR.RRRRRRR...........RRRRRR.........RRRRRRRRR.......RRRRRRR............',
    '.......RRRRRRR.RRRRRR...........RRRRRRR.......RRRRRRR.......RRRRRRRR........................RRRRRRR.RRRRRRR...........RRRRRR..........RRRRRRRR.......RRRRRRR............',
    '.......RRRRRRR.RRRRRRR..........RRRRRRR.......RRRRRRR.......RRRRRRRR........................RRRRRRR.RRRRRRR...........RRRRRR...........RRRRRRR.......RRRRRRR............',
    '.......WWWWWW..WWWWWWW..........WWWWWWW.......WWWWWWW.......WWWWWWW.........................WWWWWWW..WWWWWW...........WWWWWW...........WWWWWWWW......WWWWWWW............',
    '......WWWWWWW...WWWWWW..........WWWWWWW.......WWWWWWW.......WWWWWWW.........................WWWWWW...WWWWWWW..........WWWWWW...........WWWWWWWW......WWWWWWW............',
    '......WWWWWWW...WWWWWW..........WWWWWWW.......WWWWWWW.......WWWWWWW........................WWWWWWW...WWWWWWW..........WWWWWW............WWWWWWW......WWWWWWWWWWWWWWWWWW.',
    '......WWWWWWW...WWWWWWW.........WWWWWWW......WWWWWWW........WWWWWWW........................WWWWWWW...WWWWWWW..........WWWWWW............WWWWWWW......WWWWWWWWWWWWWWWWWW.',
    '......WWWWWW....WWWWWWW.........WWWWWWW....WWWWWWWWW........WWWWWWW........................WWWWWWW....WWWWWW..........WWWWWW............WWWWWWW......WWWWWWWWWWWWWWWWWW.',
    '.....WWWWWWW....WWWWWWW.........WWWWWWWWWWWWWWWWWWW.........WWWWWWW........................WWWWWW.....WWWWWW..........WWWWWW............WWWWWWW......WWWWWWWWWWWWWWWWWW.',
    '.....WWWWWWW.....WWWWWW.........WWWWWWWWWWWWWWWWWWW.........WWWWWWW.......................WWWWWWW.....WWWWWWW.........WWWWWW............WWWWWWW......WWWWWWWWWWWWWWWWWW.',
    '.....WWWWWWW.....WWWWWWW........WWWWWWWWWWWWWWWWW...........WWWWWWW.......................WWWWWWW.....WWWWWWW.........WWWWWW............WWWWWWW......WWWWWWWWWWWWWWWWWW.',
    '.....WWWWWW......WWWWWWW........WWWWWWWWWWWWWWWWW...........WWWWWWW.......................WWWWWWW.....WWWWWWW.........WWWWWW............WWWWWWW......WWWWWWWWWWWWWWWWWW.',
    '....WWWWWWW......WWWWWWW........WWWWWWWWWWWWWWWWWW..........WWWWWWW.......................WWWWWW.......WWWWWW.........WWWWWW............WWWWWWW......WWWWWWWWWWWWWWWWWW.',
    '....WWWWWWW.......WWWWWW........WWWWWWWWWWWWWWWWWWW.........WWWWWWW......................WWWWWWW.......WWWWWWW........WWWWWW............WWWWWWW......WWWWWWW............',
    '....WWWWWWW.......WWWWWWW.......WWWWWWWWWWWWWWWWWWW.........WWWWWWW......................WWWWWWW.......WWWWWWW........WWWWWW............WWWWWWW......WWWWWWW............',
    '....WWWWWWWWWWWWWWWWWWWWW.......WWWWWWW....WWWWWWWWW........WWWWWWW......................WWWWWWWWWWWWWWWWWWWWW........WWWWWW...........WWWWWWWW......WWWWWWW............',
    '...WWWWWWWWWWWWWWWWWWWWWW.......WWWWWWW.....WWWWWWWW........WWWWWWW......................WWWWWWWWWWWWWWWWWWWWW........WWWWWW...........WWWWWWWW......WWWWWWW............',
    '...GGGGGGGGGGGGGGGGGGGGGG.......GGGGGGG......GGGGGGGG.......GGGGGGGG....................GGGGGGGGGGGGGGGGGGGGGGG.......GGGGGG...........GGGGGGG.......GGGGGGG............',
    '...GGGGGGGGGGGGGGGGGGGGGGG......GGGGGGG......GGGGGGGG.......GGGGGGGG....................GGGGGGGGGGGGGGGGGGGGGGG.......GGGGGG..........GGGGGGGG.......GGGGGGG............',
    '...GGGGGGGGGGGGGGGGGGGGGGG......GGGGGGG.......GGGGGGG........GGGGGGGG...................GGGGGGGGGGGGGGGGGGGGGGG.......GGGGGG.........GGGGGGGGG.......GGGGGGG............',
    '..GGGGGGGGGGGGGGGGGGGGGGGG......GGGGGGG.......GGGGGGGG.......GGGGGGGG.............G.....GGGGGGGGGGGGGGGGGGGGGGG.......GGGGGG........GGGGGGGGG........GGGGGGG............',
    '..GGGGGGGGGGGGGGGGGGGGGGGG......GGGGGGG........GGGGGGG.......GGGGGGGGG..........GGG....GGGGGGGGGGGGGGGGGGGGGGGGG......GGGGGG.......GGGGGGGGGG........GGGGGGG............',
    '..GGGGGGGGGGGGGGGGGGGGGGGGG.....GGGGGGG........GGGGGGG........GGGGGGGGGG.......GGGG....GGGGGGGGGGGGGGGGGGGGGGGGG......GGGGGGGGGGGGGGGGGGGGGGG........GGGGGGGGGGGGGGGGGGG',
    '..GGGGGGG...........GGGGGGG.....GGGGGGG........GGGGGGGG.......GGGGGGGGGGGGGGGGGGGGG....GGGGGGG...........GGGGGGG......GGGGGGGGGGGGGGGGGGGGGG.........GGGGGGGGGGGGGGGGGGG',
    '.GGGGGGG............GGGGGGG.....GGGGGGG.........GGGGGGG........GGGGGGGGGGGGGGGGGGGG....GGGGGGG............GGGGGG......GGGGGGGGGGGGGGGGGGGGG..........GGGGGGGGGGGGGGGGGGG',
    '.GGGGGGG............GGGGGGG.....GGGGGGG.........GGGGGGG.........GGGGGGGGGGGGGGGGGGG...GGGGGGG.............GGGGGGG.....GGGGGGGGGGGGGGGGGGGGG..........GGGGGGGGGGGGGGGGGGG',
    '.GGGGGGG.............GGGGGGG....GGGGGGG.........GGGGGGGG........GGGGGGGGGGGGGGGGGGG...GGGGGGG.............GGGGGGG.....GGGGGGGGGGGGGGGGGGGG...........GGGGGGGGGGGGGGGGGGG',
    '.GGGGGGG.............GGGGGGG....GGGGGGG..........GGGGGGG.........GGGGGGGGGGGGGGGGGG...GGGGGGG.............GGGGGGG.....GGGGGGGGGGGGGGGGGGG............GGGGGGGGGGGGGGGGGGG',
    'GGGGGGG..............GGGGGGG....GGGGGGG..........GGGGGGG...........GGGGGGGGGGGGGGG....GGGGGGG.............GGGGGGG.....GGGGGGGGGGGGGGGGG..............GGGGGGGGGGGGGGGGGGG',
    'GGGGGGG..............GGGGGGG....GGGGGGG..........GGGGGGGG...........GGGGGGGGGGGG.....GGGGGGGG..............GGGGGGG....GGGGGGGGGGGGGG.................GGGGGGGGGGGGGGGGGGG',
    '.......................................................................GGGGGGG..........................................................................................'
  ]
};
