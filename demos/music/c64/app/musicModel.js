const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { TextEntity } = await import('./svision/js/platform/canvas2D/textEntity.js?ver='+window.srcVersion);
const { C64Color } = await import('./svision/js/platform/canvas2D/c64/c64Color.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
// begin code

/**
 * Music on the Commodore 64 platform: the Prelude in C major of J. S. Bach on
 * the SID — three voices, which is what the piece is written in, each with a
 * waveform and an envelope of its own (`preludeTune.js` makes the register
 * writes, `musicData.js` is the score). The character set here is the
 * machine's upper case, so the flats of the score are spelt as sharps.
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
  static get LINE() { return 8; }
  static get HEIGHT() { return 8; }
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

    // the colours of the machine switched on: light blue border, blue screen
    this.borderEntity.bkColor = C64Color.lightBlue;
    this.desktopEntity.bkColor = C64Color.blue;

    this.addLine('title', 0, MusicData.title, C64Color.white);
    this.addLine('composer', 1, MusicData.composer+' - '+MusicData.catalogue, C64Color.white);
    this.addLine('machine', 3, 'SID 6581 - THREE VOICES', C64Color.cyan);
    this.addLine('voices', 4, 'A TRIANGLE AND TWO PULSES', C64Color.cyan);
    this.addLine('bar', 6, '', C64Color.yellow);
    this.addLine('notes', 7, '', C64Color.lightGreen);
    this.addLine('prompt', 9, '', C64Color.lightGrey);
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
    this.lines[name] = new TextEntity(this.desktopEntity, this.app.fonts.c64Fonts8x8, 0, top+row*MusicModel.LINE,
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
      this.lines.notes.setText(MusicData.sharps(MusicData.bars[bar]));
      this.drawModel();
    }
  } // loopModel

} // MusicModel
