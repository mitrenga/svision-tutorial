const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { TextEntity } = await import('./svision/js/platform/canvas2D/textEntity.js?ver='+window.srcVersion);
const { SceneEntity } = await import('./svision/js/platform/scene3D/sceneEntity.js?ver='+window.srcVersion);
const { Mesh } = await import('./svision/js/platform/scene3D/mesh.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
// begin code

/**
 * Music on the 3D platform: the Prelude in C major of J. S. Bach on a
 * harpsichord of the library's own synthesiser — no chip and no registers, a
 * score of notes and instruments described as data (`preludeTune.js` makes
 * the score of the handler, `musicData.js` is the piece).
 *
 * The scene shows the bar that plays: every note of it is a column standing
 * on the ground — the farther right the higher the note, and the taller —
 * in the colour of its voice, and the note that sounds now is lit white. The
 * columns are built anew on every sixteenth. The text is the 2D overlay
 * over the 3D picture.
 *
 * Space, Enter, a click or a tap starts the piece and stops it — a browser
 * lets a page sound only after the player has touched it. The sound keeps
 * its own time; the model only knows when the piece was handed over (the
 * audio manager's `startedAt`) and counts the sixteenths from there.
 */
export class MusicModel extends AbstractModel {

  /** the pitch of the text lines, the height of one and the magnification of the 5x5 font, in pixels of the overlay */
  static get LINE() { return 16; }
  static get HEIGHT() { return 12; }
  static get SCALE() { return 2; }
  /** where the first text line is */
  static get TOP() { return 10; }
  /** the note in the middle of the scene (C4) and the world units a semitone is apart */
  static get MIDDLE() { return 58; }
  static get SEMITONE() { return 0.36; }
  /** the colours of the voices — the bass, the second note, the figure — and of the note that sounds */
  static get COLORS() { return ['#4080ff', '#40c0a0', '#e0a040']; }
  static get LIT() { return '#ffffff'; }
  /** milliseconds in which a second key is the same touch: a tap comes as a touch and as a click */
  static get BOUNCE() { return 300; }

  constructor(app) {
    super(app);
    this.id = 'MusicModel';
    this.view = null;
    /** the text entities by name */
    this.lines = {};
    this.playing = false;
    /** the sixteenth on the screen, -1 for none */
    this.step = -1;
    this.toggledAt = 0;
  } // constructor

  init() {
    super.init();
    this.desktopEntity.bkColor = false;   // the 3D picture shows through the overlay

    this.view = new SceneEntity(this.desktopEntity, 0, 0, this.desktopWidth, this.desktopHeight, '#ffffff', false);
    this.view.scene.setBackground('#0c1830');
    // from the front and a little above; the columns stand in the lower half of the picture, the text is over the upper
    this.view.scene.setCamera({position: [0, 4.5, 12], target: [0, 4.5, 0], fov: 60, near: 0.1, far: 100});
    this.desktopEntity.addEntity(this.view);

    this.addLine('title', 0, MusicData.title, '#ffffff');
    this.addLine('composer', 1, MusicData.composer+' - '+MusicData.catalogue, '#ffffff');
    this.addLine('machine', 3, 'HARPSICHORD', '#9cc8ff');
    this.addLine('voices', 4, 'THE SYNTHESISER OF THE LIBRARY', '#9cc8ff');
    this.addLine('bar', 6, '', '#ffe27a');
    this.addLine('notes', 7, '', '#a8f0a0');
    this.addLine('prompt', 9, '', '#c0c8d4');
    this.showState(false);
  } // init

  shutdown() {
    this.sendEvent(0, {id: 'stopAllAudioBuses'});
    super.shutdown();
  } // shutdown

  /**
   * A centred line of text across the overlay.
   * @param {string} name - Its name in `lines`.
   * @param {number} row - The row, from 0.
   * @param {string} text - The text.
   * @param {string} color - The pen colour.
   */
  addLine(name, row, text, color) {
    this.lines[name] = new TextEntity(this.desktopEntity, this.app.fonts.fonts5x5, 0, MusicModel.TOP+row*MusicModel.LINE,
      this.desktopWidth, MusicModel.HEIGHT, text, color, false, {align: 'center', scale: MusicModel.SCALE});
    this.desktopEntity.addEntity(this.lines[name]);
  } // addLine

  /**
   * The columns of a bar: one for every different note of it, the one that
   * starts at `step` lit.
   * @param {number} bar - The bar, from 0.
   * @param {number} step - The sixteenth that plays.
   */
  buildBar(bar, step) {
    var scene = this.view.scene;
    scene.clear();
    var first = bar*MusicData.stepsPerBar;
    var last = (bar == MusicData.bars.length-1) ? MusicData.steps : first+MusicData.stepsPerBar;
    // one column for every different note of the bar, in the colour of the voice that plays it first
    var voices = {}, lit = -1;
    MusicData.notes.forEach((note) => {
      if (note[0] >= first && note[0] < last) {
        if (!(note[2] in voices)) {
          voices[note[2]] = note[3];
        }
        if (note[0] == step) {
          lit = note[2];
        }
      }
    });
    Object.keys(voices).forEach((key) => {
      var note = Number(key);
      var height = 0.8+(note-36)*0.09;
      var color = (note == lit) ? MusicModel.LIT : MusicModel.COLORS[voices[note]];
      scene.mesh(Mesh.box(0.36, height, 0.36), {
        transform: {position: [(note-MusicModel.MIDDLE)*MusicModel.SEMITONE, height/2, 0], rotation: [0, 0, 0]},
        fill: color, color: color
      });
    });
  } // buildBar

  /**
   * The view fills the desktop, on init and on every resize.
   */
  resizeModel() {
    super.resizeModel();
    this.view.width = this.desktopWidth;
    this.view.height = this.desktopHeight;
    this.drawModel();                 // once more with the new size (super drew before it was known)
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
   * The prompt for what a key does now; stopped, the bar, its notes and its columns go.
   * @param {boolean} draw - Whether to draw the model (not from init(): the layout is not there yet).
   */
  showState(draw) {
    this.lines.prompt.setText(this.playing ? 'PRESS SPACE OR TAP TO STOP' : 'PRESS SPACE OR TAP TO PLAY');
    this.step = -1;
    this.lines.bar.setText('');
    this.lines.notes.setText('');
    this.view.scene.clear();
    if (draw) {
      this.drawModel();
    }
  } // showState

  /**
   * Follows the piece: the sixteenth that plays now, by the time since it started.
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
    if (step != this.step) {
      this.step = step;
      var bar = MusicData.barOf(step);
      this.lines.bar.setText('BAR '+(bar+1)+' / '+MusicData.bars.length);
      this.lines.notes.setText(MusicData.sharps(MusicData.bars[bar]));
      this.buildBar(bar, step);
      this.drawModel();
    }
  } // loopModel

} // MusicModel
