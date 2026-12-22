const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { TextEntity } = await import('./svision/js/platform/canvas2D/textEntity.js?ver='+window.srcVersion);
const { WaveformEntity } = await import('./waveformEntity.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
// begin code

/**
 * Music on the adaptive platform: the Prelude in C major of J. S. Bach from
 * a **recording** — no chip, no registers and no notes, a sound file
 * (`assets/prelude.opus`) the browser decodes and the sample handler of the
 * library plays. The desktop follows the window, so the lines are centred
 * again on every resize.
 *
 * The screen says what plays and shows the course of the recording
 * (`WaveformEntity`): its loudness from the start to the end, the part
 * already played in another colour, and the time above it. Space, Enter, a
 * click or a tap starts the piece and stops it — a browser lets a page sound
 * only after the player has touched it. The first start fetches and decodes
 * the file, which takes a moment.
 *
 * The sound runs on the audio thread and keeps its own time; the model only
 * knows when the recording was handed over (the audio manager's `startedAt`)
 * and counts the seconds from there. A player keeps his own tempo, so the
 * bars of `musicData.js` are not followed here.
 */
export class MusicModel extends AbstractModel {

  /** the pitch of the text lines and the height of one, in pixels */
  static get LINE() { return 18; }
  static get HEIGHT() { return 16; }
  /** where the first line is: the desktop is as tall as the window makes it, so the lines hang from the top */
  static get TOP() { return 24; }
  /** milliseconds in which a second key is the same touch: a tap comes as a touch and as a click */
  static get BOUNCE() { return 300; }
  /** the picture of the recording: its margin at both sides and its height, in pixels */
  static get WAVE_MARGIN() { return 24; }
  static get WAVE_HEIGHT() { return 72; }

  constructor(app) {
    super(app);
    this.id = 'MusicModel';
    /** the text entities by name */
    this.lines = {};
    this.playing = false;
    /** the file is on its way or being decoded */
    this.loading = false;
    /** the file did not come or the browser does not decode it */
    this.failed = false;
    /** the second on the screen, -1 for none, and the column of the picture the playing is at */
    this.second = -1;
    this.column = -1;
    this.toggledAt = 0;
  } // constructor

  init() {
    super.init();

    this.desktopEntity.bkColor = '#1c2c44';   // a dark blue desk

    this.addLine('title', 0, MusicData.title, '#ffffff');
    this.addLine('composer', 1, MusicData.composer+' - '+MusicData.catalogue, '#ffffff');
    this.addLine('machine', 3, 'KIMIKO ISHIZAKA, PIANO', '#9cc8ff');
    this.addLine('voices', 4, 'OPUS FILE', '#9cc8ff');
    this.addLine('bar', 6, '', '#ffe27a');
    this.waveform = new WaveformEntity(this.desktopEntity, MusicModel.WAVE_MARGIN, MusicModel.TOP+7*MusicModel.LINE+4,
      this.desktopWidth-2*MusicModel.WAVE_MARGIN, MusicModel.WAVE_HEIGHT, '#5a7494', '#a8f0a0');
    this.desktopEntity.addEntity(this.waveform);
    this.addLine('notes', 9, '', '#ff9c8c');
    this.addLine('prompt', 12, '', '#c0c8d4');
    this.showState(false);
  } // init

  shutdown() {
    this.sendEvent(0, {id: 'stopAllAudioBuses'});
    super.shutdown();
  } // shutdown

  /**
   * A centred line of text across the desktop.
   * @param {string} name - Its name in `lines`.
   * @param {number} row - The row, from 0.
   * @param {string} text - The text.
   * @param {string} color - The pen colour.
   */
  addLine(name, row, text, color) {
    this.lines[name] = new TextEntity(this.desktopEntity, this.app.fonts.vgaFonts8x16Mono, 0, MusicModel.TOP+row*MusicModel.LINE,
      this.desktopWidth, MusicModel.HEIGHT, text, color, false, {align: 'center'});
    this.desktopEntity.addEntity(this.lines[name]);
  } // addLine

  /**
   * The desktop follows the window: the layout sizes the desktop entity on
   * every resize (desktopWidth stays the platform's logical size), and the
   * lines take that width, so they stay centred.
   */
  resizeModel() {
    super.resizeModel();
    Object.keys(this.lines).forEach((name) => {
      this.lines[name].width = this.desktopEntity.width;
    });
    this.waveform.width = this.desktopEntity.width-2*MusicModel.WAVE_MARGIN;
    this.drawModel();                 // once more with the new width (super drew before it was known)
  } // resizeModel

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
    if (this.loading) {
      return;
    }
    if (this.playing) {
      this.sendEvent(0, {id: 'stopAudioBus', bus: 'music'});
      this.playing = false;
    } else {
      this.app.audioManager.startedAt = false;
      this.sendEvent(0, {id: 'openAudioBus', bus: 'music', options: {}});
      this.loading = true;
      this.failed = false;
      this.app.audioManager.loadTune((ready) => {
        this.loading = false;
        this.failed = !ready;
        if (ready) {
          // how little of a file the recording is, in kilobytes of 1024 bytes
          var size = Math.round(this.app.audioManager.fileSize/1024);
          this.lines.voices.setText('OPUS FILE '+size+'kB');
          this.waveform.setSamples(this.app.audioManager.sample.audioBuffer.getChannelData(0));
          this.sendEvent(0, {id: 'playSound', bus: 'music', sound: 'prelude', options: false});
          this.playing = true;
        }
        this.showState(true);
      });
    }
    this.showState(true);
  } // toggle

  /**
   * Seconds as m:ss.
   * @param {number} seconds
   * @returns {string}
   */
  clock(seconds) {
    seconds = Math.floor(seconds);
    return Math.floor(seconds/60)+':'+String(seconds % 60).padStart(2, '0');
  } // clock

  /**
   * The prompt for what a key does now; stopped, the time goes.
   * @param {boolean} draw - Whether to draw the model (not from init(): the layout is not there yet).
   */
  showState(draw) {
    this.lines.prompt.setText(this.loading ? 'LOADING THE RECORDING' : (this.playing ? 'PRESS SPACE OR TAP TO STOP' : 'PRESS SPACE OR TAP TO PLAY'));
    this.second = -1;
    this.waveform.progress = 0;
    this.lines.bar.setText('');
    this.lines.notes.setText(this.failed ? 'THE RECORDING IS NOT THERE OR DOES NOT DECODE' : '');
    if (draw) {
      this.drawModel();
    }
  } // showState

  /**
   * Follows the recording: the time since it started.
   * @param {number} timestamp - The frame's timestamp.
   */
  loopModel(timestamp) {
    super.loopModel(timestamp);
    var started = this.app.audioManager.startedAt;
    if (!this.playing || started === false) {
      return;
    }
    var sample = this.app.audioManager.sample;
    var elapsed = (performance.now()-started)/1000;
    if (elapsed >= sample.duration) {
      this.playing = false;
      this.showState(true);
      return;
    }
    // a second of the clock or a column of the picture further: draw
    var column = Math.floor(elapsed/sample.duration*this.waveform.width);
    var second = Math.floor(elapsed);
    if (second != this.second || column != this.column) {
      this.second = second;
      this.column = column;
      this.waveform.progress = elapsed/sample.duration;
      this.lines.bar.setText(this.clock(elapsed)+' / '+this.clock(sample.duration));
      this.drawModel();
    }
  } // loopModel

} // MusicModel
