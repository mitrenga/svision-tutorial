const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { CPCVideoRAMEntity } = await import('./svision/js/platform/canvas2D/cpc/cpcVideoRAMEntity.js?ver='+window.srcVersion);
const { CPCVideoRAM } = await import('./svision/js/platform/canvas2D/cpc/cpcVideoRAM.js?ver='+window.srcVersion);
const { CPCColor } = await import('./svision/js/platform/canvas2D/cpc/cpcColor.js?ver='+window.srcVersion);
// begin code

/**
 * The test screen: the same 16 KB of video memory in the three modes of the
 * gate array (160x200 with 16 pens, 320x200 with 4, 640x200 with 2), the
 * pens of the mode with their colours out of the 27, the firmware's
 * character set, the border, and a ball drawn into the memory by XOR the
 * way the games of the machine did it — the CPC has no hardware sprites.
 * Keys:
 *
 *   M  next mode (0, 1, 2)             B  next border colour
 *   G  next colour of the paper, pen 0 I  next colour of the ink, pen 1
 *   C  cycle the colours of the other pens (a palette animation)
 *   F  flash the border like a tape loader
 *   R  switch the machine off and on again
 *
 * A click or a tap is M. The motion of the ball is a function of the clock,
 * not of a random source — there is no simulation here to reproduce. No
 * sound: the demo has no audio manager.
 */
export class DemoModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'DemoModel';

    this.screen = null;
    this.mode = 0;
    /** bright blue, not the machine's blue of the paper, so the screen can be told from the border */
    this.border = CPCColor.index('brightBlue');
    this.pens = CPCColor.DEFAULT_PENS.slice();
    this.flashing = false;
    /** where the ball is in the memory, in pixels of mode 0, or false */
    this.ballAt = false;
  } // constructor

  init() {
    super.init();

    this.screen = new CPCVideoRAMEntity(this.desktopEntity, 0, 0, this.desktopWidth, this.desktopHeight);
    this.desktopEntity.addEntity(this.screen);
    this.setBorder(this.border);
    this.composeScreen();
  } // init

  /**
   * The border pen of the gate array: the border entity is the register.
   * @param {number} color - Firmware colour; taken modulo 27.
   */
  setBorder(color) {
    this.border = color%27;
    this.screen.videoRAM.setBorder(this.border);
    if (this.borderEntity != null) {
      this.borderEntity.bkColor = CPCColor.color(this.border);
    }
  } // setBorder

  /**
   * Writes the whole screen in the current mode: the mode and the pens to
   * the gate array, everything else into the video memory.
   */
  composeScreen() {
    var video = this.screen.videoRAM;
    var font = this.app.fonts.cpcFonts8x8;
    var pens = CPCVideoRAM.PENS[this.mode];
    var columns = 20 << this.mode;

    video.setMode(this.mode).setPens(this.pens).showCursor(false);
    this.desktopEntity.bkColor = CPCColor.color(this.pens[0]);
    video.clear(0);
    this.ballAt = false;

    var print = (column, row, text, pen, paper) => {
      video.setTextPens(pen, paper === undefined ? 0 : paper).locate(column, row).print(text, font);
    };

    // the title, as wide as the mode allows
    print(0, 0, ['svision CPC  mode 0', 'svision Amstrad CPC platform  mode 1',
      'svision Amstrad CPC platform  mode 2: 640x200 pixels, 80 columns, 2 pens'][this.mode], 1);

    // the pens of the mode in two columns: the number, in modes 1 and 2 the
    // name of the colour, and a block of the pen as paper
    var half = pens/2;
    for (var pen = 0; pen < pens; pen++) {
      var column = pen < half ? 0 : columns/2;
      var row = 2+(pen%half);
      var label = String(pen).padStart(2, ' ')+' ';
      if (this.mode > 0) {
        label += CPCColor.colorsNames[this.pens[pen]].padEnd(14, ' ');
      }
      // pen 0 would be paper on paper: its label is written with pen 1
      print(column, row, label, pen === 0 ? 1 : pen);
      print(column+label.length, row, '   ', 0, pen);
    }

    // the firmware's character set from the space on, five rows of it
    var code = 32;
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < columns && code < 256; c++) {
        video.printGlyph(font.glyphBytes(code++), c, 11+r, 1, 0);
      }
    }

    // the keys; pen 1 everywhere, so they read in every mode
    print(0, 17, 'M mode   B border', 1);
    print(0, 18, 'G paper  I ink', 1);
    print(0, 19, 'C cycle  F flash', 1);
    print(0, 20, 'R reset', 1);

    this.writeRegisters();
    this.writeRatios();
  } // composeScreen

  /**
   * The registers as a status line.
   */
  writeRegisters() {
    var video = this.screen.videoRAM;
    var font = this.app.fonts.cpcFonts8x8;
    var line = 'MODE '+this.mode+' BORDER '+String(this.border).padStart(2, '0');
    this.eraseBall();
    video.setTextPens(1, 0).locate(0, 22).print(line.padEnd(19, ' '), font);
  } // writeRegisters

  /**
   * The layout's ratio, in the last row — to see the scaling at work.
   */
  writeRatios() {
    var video = this.screen.videoRAM;
    var font = this.app.fonts.cpcFonts8x8;
    var text = 'RATIO '+this.app.layout.ratio;
    this.eraseBall();
    video.setTextPens(1, 0).locate(0, 24).print(text.substring(0, 19).padEnd(19, ' '), font);
  } // writeRatios

  // ---------------------------------------------------------------- the ball

  /**
   * XORs the ball into the memory at a place given in pixels of mode 0; a
   * pixel of the shape is 1, 2 or 4 pixels of the mode wide, so the ball is
   * the same size in all three. Drawing it twice at the same place takes it
   * away again — the whole trick of a sprite without a mask.
   * @param {number} x - The left edge, in pixels of mode 0.
   * @param {number} y - The top raster line.
   */
  xorBall(x, y) {
    var video = this.screen.videoRAM;
    var wide = 1 << this.mode;
    var pen = CPCVideoRAM.PENS[this.mode]-1;
    DemoModel.BALL.forEach((line, row) => {
      for (var column = 0; column < line.length; column++) {
        if (line.charAt(column) !== '.') {
          for (var k = 0; k < wide; k++) {
            var px = (x+column)*wide+k;
            video.setPixel(px, y+row, video.penAt(px, y+row)^pen);
          }
        }
      }
    });
  } // xorBall

  /**
   * Takes the ball out of the memory, so text can be written under it.
   */
  eraseBall() {
    if (this.ballAt !== false) {
      this.xorBall(this.ballAt.x, this.ballAt.y);
      this.ballAt = false;
    }
  } // eraseBall

  /**
   * Moves the ball along its ellipse for the moment.
   * @param {number} timestamp - Milliseconds.
   */
  moveBall(timestamp) {
    var a = timestamp/6000*2*Math.PI;
    var x = Math.round(76+Math.cos(a)*64);
    var y = Math.round(92+Math.sin(a*2)*76);
    if (this.ballAt !== false && this.ballAt.x === x && this.ballAt.y === y) {
      return;
    }
    this.eraseBall();
    this.xorBall(x, y);
    this.ballAt = {x: x, y: y};
  } // moveBall

  // ---------------------------------------------------------------- the loop

  /**
   * The next colour of a pen, never the colour of the other of pens 0 and 1
   * — ink on paper has to stay readable.
   * @param {number} pen - 0 or 1.
   */
  stepPen(pen) {
    do {
      this.pens[pen] = (this.pens[pen]+1)%27;
    } while (this.pens[pen] === this.pens[1-pen]);
  } // stepPen

  handleEvent(event) {
    if (super.handleEvent(event)) {
      return true;
    }
    switch (event.id) {
      case 'resizeModel':
        this.writeRatios();
        return true;
      case 'keyPress':
        var key = event.key.length == 1 ? event.key.toUpperCase() : event.key;
        switch (key) {
          case 'M':
          case 'Mouse1':
          case 'Touch':
            this.mode = (this.mode+1)%3;
            this.composeScreen();
            return true;
          case 'B':
            this.flashing = false;
            this.setBorder(this.border+1);
            this.writeRegisters();
            return true;
          case 'G':
            this.stepPen(0);
            this.composeScreen();
            return true;
          case 'I':
            this.stepPen(1);
            this.composeScreen();
            return true;
          case 'C':
            for (var pen = 2; pen < 16; pen++) {
              this.pens[pen] = (this.pens[pen]+1)%27;
            }
            this.composeScreen();
            return true;
          case 'F':
            this.flashing = !this.flashing;
            return true;
          case 'R':
            this.app.setModel('BootModel');
            return true;
        }
        break;
    }
    return false;
  } // handleEvent

  loopModel(timestamp) {
    super.loopModel(timestamp);

    if (this.flashing) {
      // a loader's stripes: a different colour every frame
      this.setBorder(Math.floor(timestamp/20));
    }
    this.moveBall(timestamp);
    this.screen.loopEntity(timestamp);
    this.drawModel();
  } // loopModel

} // DemoModel

// the ball: `.` leaves the picture, anything else is XORed in; 8 pixels of
// mode 0 wide and 16 lines high — a pixel of mode 0 is twice as wide as high
DemoModel.BALL = [
  '..2222..',
  '.222222.',
  '.222222.',
  '22222222',
  '22222222',
  '22222222',
  '22222222',
  '22222222',
  '22222222',
  '22222222',
  '22222222',
  '22222222',
  '22222222',
  '.222222.',
  '.222222.',
  '..2222..'
];
