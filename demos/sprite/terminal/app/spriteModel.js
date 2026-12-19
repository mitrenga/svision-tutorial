const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the terminal platform: a lettering as one SpriteEntity in the
 * middle of the screen. A terminal draws characters, not pictures — the host
 * sends bytes and the firmware puts glyphs into cells (Hello world) — but
 * its screen is a raster of dots all the same, and a sprite of the library
 * is drawn over it as on any other platform. The terminal has one colour, so
 * the sprite is mono: the grid (spriteData.js) marks its pixels with '#' and
 * the entity paints them in its pen colour, the green of the tube. A dot of
 * this terminal is twice as tall as wide, so the sprite is magnified by two
 * across (setScale) and a pixel of the grid comes out square.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();
    var config = this.app.platform.config;
    this.borderEntity.bkColor = config.borderColor;
    this.desktopEntity.bkColor = config.background;

    var sprite = new SpriteEntity(this.desktopEntity, 0, 0, config.foreground, false, 0, 0);
    sprite.setScale(2, 1);            // two dots across for every pixel of the grid, one down
    sprite.setGraphicsData({sprite: SpriteData.sprite});
    // in the middle of the desktop: the sprite knows its size once it has its data
    sprite.x = Math.floor((this.desktopWidth-sprite.width)/2);
    sprite.y = Math.floor((this.desktopHeight-sprite.height)/2);
    this.desktopEntity.addEntity(sprite);
  } // init

} // SpriteModel
