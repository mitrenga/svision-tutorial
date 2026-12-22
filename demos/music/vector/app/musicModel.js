const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { VectorTextEntity } = await import('./svision/js/platform/vector/vectorTextEntity.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
// begin code

/**
 * Music on the vector platform: the Prelude in C major of J. S. Bach on the
 * POKEY the vector cabinets of Atari carried — four channels of 8 bits,
 * joined in pairs into two voices of 16 so that the notes are in tune
 * (`preludeTune.js` makes the register writes and says why, `musicData.js`
 * is the score). The text is lines the beam draws, in the font of the vector
 * ROMs.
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

  /** the pitch of the text lines and the height of a capital, in units of the screen (1024 x 768) */
  static get LINE() { return 60; }
  static get HEIGHT() { return 26; }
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

    // the beam on the black screen
    this.desktopEntity.bkColor = false;

    this.addLine('title', 0, MusicData.title, '#40ff40');
    this.addLine('composer', 1, MusicData.composer+' - '+MusicData.catalogue, '#40ff40');
    this.addLine('machine', 3, 'POKEY AT 1.512 MHZ', '#40c0ff');
    this.addLine('voices', 4, 'TWO VOICES OF 16 BITS, IN TUNE', '#40c0ff');
    this.addLine('bar', 6, '', '#ffffff');
    this.addLine('notes', 7, '', '#ffe040');
    this.addLine('prompt', 9, '', '#40ff40');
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
    // the entity is one row high and the text is centred in it both ways
    this.lines[name] = new VectorTextEntity(this.desktopEntity, 0, top+row*MusicModel.LINE, this.desktopWidth, MusicModel.LINE,
      color, false, text, {font: this.app.fonts.vector, size: MusicModel.HEIGHT, intensity: 15, align: 'center'});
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
