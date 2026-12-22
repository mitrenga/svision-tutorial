const { AbstractApp } = await import('./svision/js/abstractApp.js?ver='+window.srcVersion);
const { MusicModel } = await import('./musicModel.js?ver='+window.srcVersion);
const { AudioManager } = await import('./audioManager.js?ver='+window.srcVersion);
const { AtariVectorFont } = await import('./svision/js/platform/vector/atari/atariVectorFont.js?ver='+window.srcVersion);
// begin code

/**
 * The application: one model and one audio manager. The sound is the POKEY
 * of the library at the clock of the Battlezone board, fed a script of
 * register writes.
 */
export class MainApp extends AbstractApp {

  constructor(platform, importPath, wsURL) {
    super(platform, 'bodyApp', importPath, wsURL);
    this.id = 'MainApp';

    this.fonts = {};
    this.fonts.vector = new AtariVectorFont();   // the font of the vector ROMs of Atari, drawn as lines
    this.audioManager = new AudioManager(this);

    /** what the input manager reads: no bindings to remap here, only whether
        a gamepad or a touch screen is there (main.js sets `supported`) */
    this.controls = {
      keyboard: {},
      mouse: {enable: false},
      gamepads: {supported: false, devices: {}},
      touchscreen: {supported: false, type: false}
    };

    this.model = new MusicModel(this);
    this.model.init();
  } // constructor

} // MainApp
