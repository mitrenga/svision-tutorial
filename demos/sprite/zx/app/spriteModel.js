const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { ZXColor } = await import('./svision/js/platform/canvas2D/zx/zxColor.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the ZX Spectrum platform: the logo of the machine as one
 * SpriteEntity in the middle of the desktop. The data is a grid of
 * characters, one per pixel (spriteData.js), and a palette says which colour
 * of the machine a character is. The sprite is drawn over the desktop pixel
 * by pixel, so its colours do not obey the 8x8 attribute cells of the real
 * screen — the stripes would clash there.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();

    // the machine switched on: white border, white paper
    this.borderEntity.bkColor = ZXColor.white;
    this.desktopEntity.bkColor = ZXColor.brightWhite;

    // the characters of the grid to the colours of the machine: {K: 'black', ...} -> {K: '#000000', ...}
    var colors = {};
    Object.keys(SpriteData.colors).forEach((char) => {
      colors[char] = ZXColor[SpriteData.colors[char]];
    });

    var sprite = new SpriteEntity(this.desktopEntity, 0, 0, false, false, 0, 0);
    sprite.setGraphicsData({sprite: SpriteData.sprite, colors: colors});
    // in the middle of the desktop: the sprite knows its size once it has its data
    sprite.x = Math.floor((this.desktopWidth-sprite.width)/2);
    sprite.y = Math.floor((this.desktopHeight-sprite.height)/2);
    this.desktopEntity.addEntity(sprite);
  } // init

} // SpriteModel
