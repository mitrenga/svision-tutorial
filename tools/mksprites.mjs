#!/usr/bin/env node
/**
 * Makes the sprites of the topic `sprite`: demos/sprite/<platform>/app/spriteData.js.
 *
 *   node tools/mksprites.mjs [--preview <dir>] [platform ...]
 *
 * A sprite of svision is a grid of characters, one per pixel, and a palette
 * that gives every character its colour (SpriteEntity). The picture here is
 * a logo of the machine from sources/logo/<platform>.svg where there is one,
 * and a lettering drawn by this tool where there is none.
 *
 * How a picture becomes a grid: the SVG is rendered large by rsvg-convert,
 * every pixel of that render is classed by the nearest of the picture's own
 * few colours (or as nothing, when it is transparent), and every pixel of the
 * grid takes the class most of the render under it has. So the grid has no
 * blends: an edge is one colour or the other, as a pixel of the machine is.
 * What machine colour a class is drawn in says the model of the demo — the
 * data only names it.
 *
 * The size: every sprite is WIDTH of its desktop wide, as the screen shows
 * it, and the letterings are fitted into the range of shapes the logos have
 * (RATIO), so nothing is small or large beside the rest. A machine whose
 * pixel is not square (`aspect`, how much taller than wide it is shown) gets
 * fewer rows for the same height.
 *
 * Needs rsvg-convert and ImageMagick's convert; --preview writes a PNG of
 * every sprite, on a grey ground, enlarged.
 */

import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

/** how much of the desktop's width a sprite takes */
const WIDTH = 0.75;
/** width : height of a lettering as shown — the logos are 3.1 to 4.3 */
const RATIO = [3.1, 4.0];
/** the width the SVG is rendered at, pixels */
const RENDER = 2400;

const TRANSPARENT = '.';

/**
 * A lettering as SVG: one line of text, every letter in its own colour.
 * The colours are only marks for the classes, the grid does not keep them.
 */
function lettering(text, font, fills) {
  var spans = '';
  for (var i = 0; i < text.length; i++) {
    spans += '<tspan fill="'+fills[i%fills.length]+'">'+text[i]+'</tspan>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(text.length*400+200)+'" height="700">'+
    '<text x="100" y="500" font-size="400" '+font+'>'+spans+'</text></svg>';
}

const SANS = 'font-family="DejaVu Sans" font-weight="bold"';
const NARROW = 'font-family="Nimbus Sans Narrow" font-weight="bold"';

/**
 * The sprites. `desktop` is the width of the platform's desktop in pixels
 * of the grid, `classes` the colours of the picture and the character each
 * becomes (TRANSPARENT for none), `names` what the model is told about the
 * characters. `after` works on the finished grid.
 */
const SPRITES = {
  zx: {
    source: 'sources/logo/zx.svg', desktop: 256,
    classes: {'#000000': 'K', '#FF1F1F': 'R', '#FFC610': 'Y', '#3D9B00': 'G', '#00A7E1': 'C'},
    names: {K: 'black', R: 'brightRed', Y: 'brightYellow', G: 'green', C: 'brightCyan'},
    // the logo's stripes lean a little less than 45 degrees, which makes uneven steps: here they are straight
    after: (grid) => diagonal(grid, 'RYGC')
  },
  c64: {
    source: 'sources/logo/c64.svg', desktop: 320,
    // the white is the outline that parts the logo from a dark ground: on the white screen it is nothing
    classes: {'#FFFFFF': TRANSPARENT, '#F20029': 'R', '#FD7801': 'O', '#F2F540': 'Y', '#48CC31': 'G', '#14A3FD': 'L', '#002684': 'B'},
    names: {R: 'red', O: 'orange', Y: 'yellow', G: 'green', L: 'lightBlue', B: 'blue'}
  },
  cpc: {
    source: 'sources/logo/cpc.svg', desktop: 320,
    classes: {'#FEFEFE': 'W', '#000000': 'K', '#730C07': 'R', '#2F8600': 'G', '#33178A': 'B'},
    names: {W: 'brightWhite', K: 'black', R: 'red', G: 'green', B: 'blue'}
  },
  atari8: {
    source: 'sources/logo/atari8.svg', desktop: 320,
    // one colour: a mono sprite, its pen is the model's; the white square behind the logo is nothing
    classes: {'#FFFFFF': TRANSPARENT, '#000000': '#'},
    // the registered mark is a blot at this size: everything right of the last letter is dropped
    cropRight: 177.6/192.756
  },
  vga: {
    svg: lettering('VGA', SANS, ['#000000']), desktop: 320, aspect: 1.2,
    classes: {'#000000': '#'},
    // the 24 hues of the default palette across the width, a to x, and their dark ring as the shadow, A to X
    after: (grid) => shadow(hues(grid, 24), 2, 2, (c) => c.toUpperCase()),
    note: 'a-x: the 24 hues of the default palette (registers 32-55) left to right; A-X: the shadow, the same hue of the dark ring (104-127)'
  },
  terminal: {
    // the grid is half the dots across: the model doubles it (a dot is twice as tall as wide)
    svg: lettering('TERMINAL', NARROW, ['#000000']), desktop: 400,
    classes: {'#000000': '#'}
  },
  snes: {
    svg: lettering('SNES', SANS, ['#FF0000', '#FFFF00', '#00FF00', '#0000FF']), desktop: 256, aspect: 8/7,
    classes: {'#FF0000': 'R', '#FFFF00': 'Y', '#00FF00': 'G', '#0000FF': 'B'},
    after: (grid) => shadow(grid, 2, 2, () => 'S'),
    note: 'R Y G B: the four letters in the colours of the pad\'s buttons; S: the shadow'
  },
  arcade: {
    svg: lettering('ARCADE', SANS, ['#000000']), desktop: 224,
    classes: {'#000000': '#'},
    // three bands down the height, as the strips of coloured film on the glass of a cabinet
    after: (grid) => bands(grid, ['R', 'W', 'G']),
    note: 'R W G: three bands down the height, as the coloured film on the glass of a cabinet'
  },
  adaptive: {
    svg: lettering('ADAPTIVE', NARROW, ['#000000']), desktop: 512,
    classes: {'#000000': 'W'},
    after: (grid) => shadow(grid, 3, 3, () => 'S'),
    note: 'W: the letters; S: the shadow'
  },
  webgl2: {
    // not pixels but boxes: every run of a row becomes one, so the grid is coarse
    svg: lettering('WebGL2', SANS, ['#000000']), grid: 64,
    classes: {'#000000': '#'}
  }
};

// ---------------------------------------------------------------- rendering

function hexRGB(hex) {
  return [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16)];
}

/**
 * Renders an SVG and classes every pixel.
 * @returns {{width, height, cls: Uint8Array, chars: string[]}} cls holds indexes into chars; 0 is nothing.
 */
function render(svg, classes, cropRight) {
  var png = execFileSync('rsvg-convert', ['-w', String(RENDER)], {input: svg, maxBuffer: 1 << 28});
  var size = execFileSync('convert', ['png:-', '-format', '%w %h', 'info:'], {input: png}).toString().trim().split(' ').map(Number);
  var rgba = execFileSync('convert', ['png:-', '-depth', '8', 'rgba:-'], {input: png, maxBuffer: 1 << 28});
  var width = size[0], height = size[1];
  var chars = [TRANSPARENT], colors = [null];
  Object.keys(classes).forEach((hex) => {
    chars.push(classes[hex]);
    colors.push(hexRGB(hex));
  });
  var cls = new Uint8Array(width*height);
  var limit = cropRight ? Math.floor(width*cropRight) : width;
  for (var y = 0; y < height; y++) {
    for (var x = 0; x < limit; x++) {
      var i = (y*width+x)*4;
      if (rgba[i+3] < 128) {
        continue;
      }
      var best = 0, bestD = Infinity;
      for (var c = 1; c < colors.length; c++) {
        var dr = rgba[i]-colors[c][0], dg = rgba[i+1]-colors[c][1], db = rgba[i+2]-colors[c][2];
        var d = dr*dr+dg*dg+db*db;
        if (d < bestD) {
          bestD = d;
          best = c;
        }
      }
      cls[y*width+x] = chars[best] == TRANSPARENT ? 0 : best;
    }
  }
  return {width, height, cls, chars};
}

/** The rectangle of the render that holds anything. */
function bounds(image) {
  var x0 = image.width, y0 = image.height, x1 = -1, y1 = -1;
  for (var y = 0; y < image.height; y++) {
    for (var x = 0; x < image.width; x++) {
      if (image.cls[y*image.width+x]) {
        if (x < x0) { x0 = x; }
        if (x > x1) { x1 = x; }
        if (y < y0) { y0 = y; }
        if (y > y1) { y1 = y; }
      }
    }
  }
  return {x: x0, y: y0, width: x1-x0+1, height: y1-y0+1};
}

/** The grid: every pixel the class most of the render under it has. */
function sample(image, box, cols, rows) {
  var grid = [];
  var counts = new Uint32Array(image.chars.length);
  for (var r = 0; r < rows; r++) {
    var row = '';
    var ya = Math.round(box.y+r*box.height/rows), yb = Math.max(ya+1, Math.round(box.y+(r+1)*box.height/rows));
    for (var c = 0; c < cols; c++) {
      var xa = Math.round(box.x+c*box.width/cols), xb = Math.max(xa+1, Math.round(box.x+(c+1)*box.width/cols));
      counts.fill(0);
      for (var y = ya; y < yb; y++) {
        for (var x = xa; x < xb; x++) {
          counts[image.cls[y*image.width+x]]++;
        }
      }
      var best = 0;
      for (var k = 1; k < counts.length; k++) {
        if (counts[k] > counts[best]) {
          best = k;
        }
      }
      row += image.chars[best];
    }
    grid.push(row);
  }
  return grid;
}

// ------------------------------------------------------ work on the grid

/** Every pixel takes one of `count` letters from 'a' by its column. */
function hues(grid, count) {
  var width = grid[0].length;
  return grid.map((row) => row.split('').map((c, x) => c == TRANSPARENT ? c : String.fromCharCode(97+Math.floor(x*count/width))).join(''));
}

/** Every pixel takes the character of its band down the height. */
function bands(grid, chars) {
  return grid.map((row, y) => row.split('').map((c) => c == TRANSPARENT ? c : chars[Math.floor(y*chars.length/grid.length)]).join(''));
}

/** A shadow dx right and dy down, where the picture is not; the grid grows by it. */
function shadow(grid, dx, dy, char) {
  var width = grid[0].length+dx, height = grid.length+dy;
  var at = (x, y) => (y >= 0 && y < grid.length && x >= 0 && x < grid[0].length) ? grid[y][x] : TRANSPARENT;
  var out = [];
  for (var y = 0; y < height; y++) {
    var row = '';
    for (var x = 0; x < width; x++) {
      var c = at(x, y), from = at(x-dx, y-dy);
      row += c != TRANSPARENT ? c : (from != TRANSPARENT ? char(from) : TRANSPARENT);
    }
    out.push(row);
  }
  return out;
}

/**
 * The stripes drawn anew as a clean diagonal: the bottom row is kept as it
 * is and every row above has the same stripes one pixel further left. What
 * is drawn over the stripes stays, and so does anything left of them in
 * a stripe's colour (the lettering under the logo).
 */
function diagonal(grid, stripes) {
  var last = grid.length-1;
  var start = (row) => {
    // the stripes begin at the first of their colours that the lettering does not use too
    var at = -1;
    for (var i = 0; i < stripes.length-1; i++) {
      var x = row.indexOf(stripes[i]);
      if (x >= 0 && (at < 0 || x < at)) {
        at = x;
      }
    }
    return at;
  };
  var bottom = grid[last], left = start(bottom);
  return grid.map((row, y) => {
    var from = start(row), shift = last-y;
    var cells = row.split('').map((c, x) => (from >= 0 && x >= from && stripes.includes(c)) ? TRANSPARENT : c);
    for (var x = left; x < bottom.length; x++) {
      var c = bottom[x], to = x-shift;
      if (stripes.includes(c) && to >= 0 && cells[to] == TRANSPARENT) {
        cells[to] = c;
      }
    }
    return cells.join('');
  });
}

// --------------------------------------------------------------- the files

function make(platform, previewDir) {
  var def = SPRITES[platform];
  var svg = def.svg || readFileSync(path.join(ROOT, def.source));
  var image = render(svg, def.classes, def.cropRight);
  var box = bounds(image);
  var aspect = def.aspect || 1;
  var cols = def.grid || Math.round(def.desktop*WIDTH);
  var ratio = box.width/box.height;
  if (def.svg) {
    ratio = Math.min(RATIO[1], Math.max(RATIO[0], ratio));   // a lettering is stretched into the logos' range
  }
  var rows = Math.round(cols/ratio/aspect);
  var grid = sample(image, box, cols, rows);
  if (def.after) {
    grid = def.after(grid);
  }

  var from = def.source ? def.source : 'a lettering drawn by the tool';
  var out = '// begin code\n\n/**\n * The sprite of the demo: '+grid[0].length+' x '+grid.length+' pixels, one character each, \''+TRANSPARENT+'\' for none.\n';
  out += ' * Made by tools/mksprites.mjs from '+from+' — change the tool, not this file.\n';
  if (def.note) {
    out += ' * '+def.note+'.\n';
  }
  out += ' */\nexport const SpriteData = {\n';
  if (def.names) {
    out += '  /** the colour of every character, by its name in the platform\'s palette */\n  colors: '+JSON.stringify(def.names).replace(/"/g, '\'').replace(/,/g, ', ').replace(/:/g, ': ')+',\n';
  }
  out += '  sprite: [\n'+grid.map((row) => '    \''+row+'\'').join(',\n')+'\n  ]\n};\n';
  var file = path.join(ROOT, 'demos/sprite', platform, 'app/spriteData.js');
  writeFileSync(file, out);
  console.log(platform.padEnd(9)+String(grid[0].length).padStart(4)+' x '+String(grid.length).padEnd(4)+' shown '+(grid[0].length/(grid.length*aspect)).toFixed(2)+' : 1   '+path.relative(ROOT, file));

  if (previewDir) {
    preview(platform, grid, aspect, previewDir);
  }
}

/** A PNG to look at: every character a colour of its own, enlarged, the pixel in its shape. */
function preview(platform, grid, aspect, dir) {
  var marks = {K: [0, 0, 0], W: [255, 255, 255], '#': [255, 255, 255], R: [230, 40, 40], Y: [240, 220, 50], G: [60, 180, 60],
    C: [60, 200, 240], L: [100, 150, 255], B: [30, 40, 180], O: [230, 130, 30], S: [40, 40, 60]};
  var width = grid[0].length, height = grid.length;
  var rgb = Buffer.alloc(width*height*3);
  for (var y = 0; y < height; y++) {
    for (var x = 0; x < width; x++) {
      var c = grid[y][x], color = [128, 128, 128];
      if (c != TRANSPARENT) {
        color = marks[c];
        if (!color) {
          var lower = c >= 'a' && c <= 'x', h = (c.toLowerCase().charCodeAt(0)-97)*10;
          color = [lower ? 255-h : 100-h/3, lower ? h : h/3, lower ? 128 : 50];
        }
      }
      rgb.set(color, (y*width+x)*3);
    }
  }
  mkdirSync(dir, {recursive: true});
  execFileSync('convert', ['-size', width+'x'+height, '-depth', '8', 'rgb:-', '-filter', 'point', '-resize', (width*4)+'x'+Math.round(height*4*aspect)+'!', path.join(dir, platform+'.png')], {input: rgb});
}

var args = process.argv.slice(2), previewDir = null;
var at = args.indexOf('--preview');
if (at >= 0) {
  previewDir = args[at+1];
  args.splice(at, 2);
}
(args.length ? args : Object.keys(SPRITES)).forEach((platform) => {
  if (!SPRITES[platform]) {
    console.error('unknown platform '+platform);
    process.exit(1);
  }
  make(platform, previewDir);
});
