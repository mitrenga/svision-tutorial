const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { TextEntity } = await import('./svision/js/platform/canvas2D/textEntity.js?ver='+window.srcVersion);
const { VGAPalette } = await import('./svision/js/platform/canvas2D/vga/vgaPalette.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
// begin code

/**
 * Music on the VGA platform: the Prelude in C major of J. S. Bach on the
 * OPL2 of an AdLib — nine channels of FM synthesis, more than the piece has
 * voices, so every note gets a channel of its own and rings on
 * (`preludeTune.js` makes the register writes, `musicData.js` is the score).
 *
 * The screen says what plays and where the piece is: the bar and its notes,
 * bottom first. Space, Enter, a click or a tap starts the piece and stops it
 * — a browser lets a page sound only after the player has touched it.
 *
 * The sound runs on the audio thread and keeps its own time; the model only
 * knows when the piece was handed over (the audio manager's `startedAt`) and
 * counts the bars from there.
 */
export class MusicModel extends AbstractModel {

  /** the pitch of the text lines and the height of one, in pixels */
  static get LINE() { return 16; }
  static get HEIGHT() { return 16; }
  /** the text lines of the screen, from the first to the last */
  static get ROWS() { return 10; }
  /** milliseconds in which a second key is the same touch: a tap comes as a touch and as a click */
  static get BOUNCE() { return 300; }

  constructor(app) {
    super(app);
    this.id = 'MusicModel';
    /** the text entities by name */
    this.lines = {};
    this.playing = false;
    /** the bar on the screen, -1 for none */
    this.bar = -1;
    this.toggledAt = 0;
  } // constructor

  init() {
    super.init();

    // a black screen and the colours of the BIOS's default palette
    var palette = VGAPalette.defaultPalette();
    this.borderEntity.bkColor = palette.cssColor(0);
    this.desktopEntity.bkColor = palette.cssColor(0);

    this.addLine('title', 0, MusicData.title, palette.cssColor(15));
    this.addLine('composer', 1, MusicData.composer+' - '+MusicData.catalogue, palette.cssColor(15));
    this.addLine('machine', 3, 'OPL2 - NINE CHANNELS OF FM', palette.cssColor(11));
    this.addLine('voices', 4, 'EVERY NOTE RINGS ON ITS OWN', palette.cssColor(11));
    this.addLine('bar', 6, '', palette.cssColor(14));
    this.addLine('notes', 7, '', palette.cssColor(10));
    this.addLine('prompt', 9, '', palette.cssColor(7));
    this.showState(false);
  } // init

  shutdown() {
    this.sendEvent(0, {id: 'stopAllAudioBuses'});
    super.shutdown();
  } // shutdown

  /**
   * A centred line of text across the desktop.
   * @param {string} name - Its name in `lines`.
   * @param {number} row - The row, 0 to ROWS-1; the rows are centred on the desktop.
   * @param {string} text - The text.
   * @param {string} color - The pen colour.
   */
  addLine(name, row, text, color) {
    var top = Math.floor((this.desktopHeight-MusicModel.ROWS*MusicModel.LINE)/2);
    this.lines[name] = new TextEntity(this.desktopEntity, this.app.fonts.vgaFonts8x16Mono, 0, top+row*MusicModel.LINE,
      this.desktopWidth, MusicModel.HEIGHT, text, color, false, {align: 'center'});
    this.desktopEntity.addEntity(this.lines[name]);
  } // addLine

  handleEvent(event) {
    if (super.handleEvent(event)) {
      return true;
    }
    if (event.id == 'keyPress' && [' ', 'Enter', 'Mouse1', 'Touch'].indexOf(event.key) >= 0) {
      this.toggle();
      return true;
    }
    return false;
  } // handleEvent

  /**
   * Starts the piece, or stops it. The bus is opened here and not in init():
   * this runs inside the player's key or tap, which is what lets a browser
   * start the audio.
   */
  toggle() {
    var now = performance.now();
    if (now-this.toggledAt < MusicModel.BOUNCE) {
      return;
    }
    this.toggledAt = now;
    if (this.playing) {
      this.sendEvent(0, {id: 'stopAudioBus', bus: 'music'});
      this.playing = false;
    } else {
      this.app.audioManager.startedAt = false;
      this.sendEvent(0, {id: 'openAudioBus', bus: 'music', options: {}});
      this.sendEvent(0, {id: 'playSound', bus: 'music', sound: 'prelude', options: false});
      this.playing = true;
    }
    this.showState(true);
  } // toggle

  /**
   * The prompt for what a key does now; stopped, the bar and its notes go.
   * @param {boolean} draw - Whether to draw the model (not from init(): the layout is not there yet).
   */
  showState(draw) {
    this.lines.prompt.setText(this.playing ? 'PRESS SPACE OR TAP TO STOP' : 'PRESS SPACE OR TAP TO PLAY');
    this.bar = -1;
    this.lines.bar.setText('');
    this.lines.notes.setText('');
    if (draw) {
      this.drawModel();
    }
  } // showState

  /**
   * Follows the piece: the bar that plays now, by the time since it started.
   * @param {number} timestamp - The frame's timestamp.
   */
  loopModel(timestamp) {
    super.loopModel(timestamp);
    var started = this.app.audioManager.startedAt;
    if (!this.playing || started === false) {
      return;
    }
    var step = MusicData.stepAt(performance.now()-started);
    if (step < 0) {
      return;
    }
    if (step >= MusicData.steps+MusicData.stepsPerBar) {
      // over, and the last chord has rung out
      this.playing = false;
      this.showState(true);
      return;
    }
    var bar = MusicData.barOf(step);
    if (bar != this.bar) {
      this.bar = bar;
      this.lines.bar.setText('BAR '+(bar+1)+' / '+MusicData.bars.length);
      this.lines.notes.setText(MusicData.bars[bar]);
      this.drawModel();
    }
  } // loopModel

} // MusicModel
