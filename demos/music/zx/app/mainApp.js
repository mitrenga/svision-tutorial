const { AbstractApp } = await import('./svision/js/abstractApp.js?ver='+window.srcVersion);
const { MusicModel } = await import('./musicModel.js?ver='+window.srcVersion);
const { AudioManager } = await import('./audioManager.js?ver='+window.srcVersion);
const { ZXFonts8x8 } = await import('./svision/js/platform/canvas2D/zx/zxFonts8x8.js?ver='+window.srcVersion);
// begin code

/**
 * The application: one model and one audio manager. The sound is the beeper
 * of the machine as a chip of the library, fed a script of port writes.
 */
export class MainApp extends AbstractApp {

  constructor(platform, importPath, wsURL) {
    super(platform, 'bodyApp', importPath, wsURL);
    this.id = 'MainApp';

    this.fonts = {};
    this.fonts.zxFonts8x8Mono = new ZXFonts8x8(this, false);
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
