const { AbstractApp } = await import('./svision/js/abstractApp.js?ver='+window.srcVersion);
const { CPCFonts8x8 } = await import('./svision/js/platform/canvas2D/cpc/cpcFonts8x8.js?ver='+window.srcVersion);
const { CPCBootModel } = await import('./svision/js/platform/canvas2D/cpc/cpcBootModel.js?ver='+window.srcVersion);
const { DemoModel } = await import('./demoModel.js?ver='+window.srcVersion);
const { Version } = await import('./version.js?ver='+window.srcVersion);
// begin code

/**
 * The demo application: switches the machine on, loads and runs the demo.
 * Two models, switched by name the way the games do it. No sound — the AY
 * chip is the library's own, clocked at 1 MHz on this machine, and the demo
 * has no audio manager at all.
 */
export class MainApp extends AbstractApp {

  constructor(platform, importPath, wsURL) {
    super(platform, 'bodyApp', importPath, wsURL);
    this.id = 'MainApp';
    this.version = Version;

    this.fonts = {};
    /** the firmware's character set; `glyphBytes()` for the video memory, a font for text entities */
    this.fonts.cpcFonts8x8 = new CPCFonts8x8(this, false);

    /** what the input manager reads: no bindings to remap here, only whether
        a gamepad or a touch screen is there (main.js sets `supported`) */
    this.controls = {
      keyboard: {},
      mouse: {enable: false},
      gamepads: {supported: false, devices: {}},
      touchscreen: {supported: false, type: false}
    };

    this.setModel('BootModel');
  } // constructor

  /**
   * Switches models: shuts the current one down, makes the next, initialises
   * it and lays it out.
   * @param {string} model - 'BootModel' or 'DemoModel'.
   */
  setModel(model) {
    var needResizeApp = false;
    if (this.model) {
      this.model.shutdown();
      needResizeApp = true;
    }
    switch (model) {
      case 'BootModel':
        this.model = new CPCBootModel(this, {
          nextModel: 'DemoModel',
          commands: [
            {command: 'run"cpcdemo', output: ['Press PLAY then any key:', 'Loading CPCDEMO block 1']}
          ]
        });
        break;
      case 'DemoModel':
        this.model = new DemoModel(this);
        break;
    } // switch
    this.model.init();
    if (needResizeApp) {
      this.resizeApp();
    }
  } // setModel

} // MainApp
