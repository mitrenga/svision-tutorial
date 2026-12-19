const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { TextEntity } = await import('./svision/js/platform/canvas2D/textEntity.js?ver='+window.srcVersion);
const { CPCColor } = await import('./svision/js/platform/canvas2D/cpc/cpcColor.js?ver='+window.srcVersion);
// begin code

export class HelloWorldModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'HelloWorldModel';
  } // constructor

  init() {
    super.init();

    // the paper and the ink of the machine switched on: blue and bright yellow; the border
    // is bright blue, not the machine's blue, so the screen can be told from it
    this.borderEntity.bkColor = CPCColor.brightBlue;
    this.desktopEntity.bkColor = CPCColor.blue;
    this.desktopEntity.addEntity(new TextEntity(this.desktopEntity, this.app.fonts.cpcFonts8x8, 0, 0, this.desktopWidth, 8, 'Hello world!', CPCColor.brightYellow, false, {}));
  } // init

} // HelloWorldModel
