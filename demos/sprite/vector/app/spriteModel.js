const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { VectorTextEntity } = await import('./svision/js/platform/vector/vectorTextEntity.js?ver='+window.srcVersion);
// begin code

/**
 * A "sprite" on the vector platform: there are no pixels on an XY monitor,
 * so an object is not a grid of them but a display list — the lines the beam
 * draws. Here the object is a lettering: the glyphs of the Atari vector font
 * as polylines, the capitals 136 units high, which makes the word three
 * quarters of the screen wide, in the middle of the desktop.
 */
export class SpriteModel extends AbstractModel {

  /** the height of a capital: (5 cells of 12 + a glyph of 8) * 136/12 = 771 units of the 1024 across */
  static get SIZE() { return 136; }

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();

    // the beam on the black screen, full intensity, the green of Battlezone's menu;
    // the entity is the whole desktop and the text is centred in it both ways
    this.desktopEntity.bkColor = false;
    this.desktopEntity.addEntity(new VectorTextEntity(this.desktopEntity, 0, 0, this.desktopWidth, this.desktopHeight, '#40ff40', false, 'VECTOR', {font: this.app.fonts.vector, size: SpriteModel.SIZE, intensity: 15, align: 'center'}));
  } // init

} // SpriteModel
