const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { TerminalScreen } = await import('./svision/js/platform/canvas2D/terminal/terminalScreen.js?ver='+window.srcVersion);
const { TerminalVT52 } = await import('./svision/js/platform/canvas2D/terminal/terminalVT52.js?ver='+window.srcVersion);
const { TerminalLine } = await import('./svision/js/platform/canvas2D/terminal/terminalLine.js?ver='+window.srcVersion);
const { TerminalScreenEntity } = await import('./svision/js/platform/canvas2D/terminal/terminalScreenEntity.js?ver='+window.srcVersion);
const { IE15Terminal } = await import('./ie15Terminal.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
// begin code

/**
 * Music on the terminal platform — which has none. A terminal makes one
 * sound: the beeper that answers the byte BEL (07), on the 15IE-00-013 a
 * tone of 2400 Hz for 400 ms, always the same. No program at the other end
 * of the line can make it play a note.
 *
 * So the host does what a host can: it **types** the Prelude in C major of
 * J. S. Bach in tempo — the name of every note as its sixteenth comes, a bar
 * a line — and sends BEL at the start of every bar. The piece is on the
 * screen as it would sound, and the bell beats the bars.
 *
 * Nothing here touches the screen: the model is the host and the terminal's
 * firmware (TerminalVT52 with the 15IE profile over a TerminalScreen), the
 * bytes go down a line of 9600 baud, and the bell is an event of the
 * firmware (`onBell`) that the model turns into the terminal's beep. The
 * terminal's character set has no small Latin letters, so the flats of the
 * score are spelt as sharps.
 *
 * Space, Enter, a click or a tap starts the piece and stops it — a browser
 * lets a page sound only after the player has touched it.
 */
export class MusicModel extends AbstractModel {

  /** milliseconds in which a second key is the same touch: a tap comes as a touch and as a click */
  static get BOUNCE() { return 300; }

  constructor(app) {
    super(app);
    this.id = 'MusicModel';

    this.charset = null;
    this.screen = null;
    this.firmware = null;
    this.line = null;
    this.terminalEntity = null;
    /** the terminal's clock: when it was switched on and the second shown */
    this.powerOn = null;
    this.statusSecond = -1;

    this.playing = false;
    /** when the first note was typed, on the clock of performance.now() */
    this.startedAt = 0;
    /** the next sixteenth the host has to type */
    this.nextStep = 0;
    this.toggledAt = 0;
  } // constructor

  init() {
    super.init();
    var config = this.app.platform.config;
    this.borderEntity.bkColor = config.borderColor;
    this.desktopEntity.bkColor = config.background;

    this.charset = IE15Terminal.charset();
    this.screen = new TerminalScreen(config);
    this.firmware = new TerminalVT52(this.screen, this.charset, IE15Terminal.profile());
    this.firmware.onBell = () => this.sendEvent(0, {id: 'playSound', bus: 'bell', sound: 'bell', options: false});
    this.line = new TerminalLine((value) => this.firmware.writeByte(value), {baud: IE15Terminal.BAUD});
    this.terminalEntity = new TerminalScreenEntity(this.desktopEntity, 0, 0,
      this.desktopWidth, this.desktopHeight, this.screen, this.app.fonts.terminal, config);
    this.desktopEntity.addEntity(this.terminalEntity);

    this.line.push(this.charset.shiftCodes.SI);            // the terminal into the Latin set
    this.header();
    this.send('PRESS SPACE OR TAP TO PLAY\r\n');
  } // init

  shutdown() {
    this.sendEvent(0, {id: 'stopAllAudioBuses'});
    super.shutdown();
  } // shutdown

  // ------------------------------------------------------------------- host

  /**
   * The host sends text: the charset encodes the printable characters and a
   * control character (CR, LF, BEL) goes as its own byte.
   * @param {string} text - Capitals, digits and punctuation of the Latin set.
   */
  send(text) {
    var run = '';
    var flushRun = () => {
      if (run) {
        this.line.push(this.charset.encode(run, 'SI').bytes);
        run = '';
      }
    };
    Array.from(text).forEach((ch) => {
      if (ch.charCodeAt(0) < 0x20) {
        flushRun();
        this.line.push(ch.charCodeAt(0));
      } else {
        run += ch;
      }
    });
    flushRun();
  } // send

  /** The host clears the screen (ESC H, ESC J) and says what this is. */
  header() {
    this.line.push([0x1B, 0x48, 0x1B, 0x4A]);
    this.send(MusicData.title+'  -  '+MusicData.composer+', '+MusicData.catalogue+'\r\n');
    this.send('A TERMINAL HAS ONE SOUND: THE BELL (BEL, 07), 2400 HZ FOR 400 MS.\r\n');
    this.send('THE HOST TYPES THE PIECE IN TEMPO, A BAR A LINE, AND RINGS THE BELL EACH BAR.\r\n');
    this.send('\r\n');
  } // header

  /**
   * The host types a sixteenth: at the start of a bar a new line, the bell
   * and the number of the bar, then the note that starts now.
   * @param {number} step - The sixteenth, from 0.
   */
  typeStep(step) {
    if (step % MusicData.stepsPerBar == 0 && step < MusicData.bars.length*MusicData.stepsPerBar) {
      var bar = step/MusicData.stepsPerBar+1;
      this.send('\r\n\x07'+(bar < 10 ? ' ' : '')+bar+'  ');
    }
    var note = MusicData.notes.find((n) => n[0] == step);
    if (note) {
      this.send(MusicModel.noteName(note[2])+' ');
    }
  } // typeStep

  /**
   * The name of a note the way the trackers spell it: sharps only.
   * @param {number} note - The MIDI number.
   * @returns {string} 'C4', 'F#2'.
   */
  static noteName(note) {
    return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][note % 12]+(Math.floor(note/12)-1);
  } // noteName

  // --------------------------------------------------------------- the keys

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
   * Starts the piece, or stops it. The bus of the bell is opened here and
   * not in init(): this runs inside the player's key or tap, which is what
   * lets a browser start the audio.
   */
  toggle() {
    var now = performance.now();
    if (now-this.toggledAt < MusicModel.BOUNCE) {
      return;
    }
    this.toggledAt = now;
    if (this.playing) {
      this.stop();
    } else {
      this.sendEvent(0, {id: 'openAudioBus', bus: 'bell', options: {}});
      this.line.flush();
      this.header();
      this.send('PRESS SPACE OR TAP TO STOP\r\n');
      this.playing = true;
      this.startedAt = now;
      this.nextStep = 0;
    }
  } // toggle

  /** The host stops typing and says how to start again. */
  stop() {
    this.playing = false;
    this.send('\r\n\r\nPRESS SPACE OR TAP TO PLAY\r\n');
  } // stop

  loopModel(timestamp) {
    super.loopModel(timestamp);
    if (this.playing) {
      // every sixteenth whose time has come; a tab that slept types what it missed at once
      var step = MusicData.stepAt(performance.now()-this.startedAt);
      while (this.playing && this.nextStep <= step) {
        if (this.nextStep >= MusicData.steps) {
          this.stop();
        } else {
          this.typeStep(this.nextStep++);
        }
      }
    }
    this.line.update(timestamp);                   // bytes arrive at the speed of the line
    this.terminalEntity.loopEntity(timestamp);     // the cursor blinks
    if (this.powerOn === null) {
      this.powerOn = timestamp;
    }
    var second = Math.floor((timestamp-this.powerOn)/1000);
    if (second != this.statusSecond) {
      this.statusSecond = second;
      IE15Terminal.drawStatus(this.screen, this.charset, second);
    }
    this.drawModel();                              // the app's loop only ticks the model; drawing is the model's
  } // loopModel

} // MusicModel
