const { AbstractApp } = await import('./svision/js/abstractApp.js?ver='+window.srcVersion);
const { MusicModel } = await import('./musicModel.js?ver='+window.srcVersion);
const { AudioManager } = await import('./audioManager.js?ver='+window.srcVersion);
const { VGAFonts8x16 } = await import('./svision/js/platform/canvas2D/vga/vgaFonts8x16.js?ver='+window.srcVersion);
// begin code

/**
 * The application: one model and one audio manager. The sound is the
 * library's own synthesiser, the oscillator handler, playing a score.
 */
export class MainApp extends AbstractApp {

  constructor(platform, importPath, wsURL) {
    super(platform, 'bodyApp', importPath, wsURL);
    this.id = 'MainApp';

    this.fonts = {};
    this.fonts.vgaFonts8x16Mono = new VGAFonts8x16(this, false);   // the IBM PC's 8x16 text-mode font, as the adaptive demo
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
