const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { C64Color } = await import('./svision/js/platform/canvas2D/c64/c64Color.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the Commodore 64 platform: the logo of the machine as one
 * SpriteEntity in the middle of the desktop. The data is a grid of
 * characters, one per pixel (spriteData.js), and a palette says which of the
 * 16 colours of the VIC-II a character is. This is the library's free sprite
 * of any size and any number of colours; the eight 24x21 hardware sprites of
 * the chip are C64SpriteEntity, shown in the demo.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();

    // the light blue border of the machine switched on; the screen white, the logo's own ground
    this.borderEntity.bkColor = C64Color.lightBlue;
    this.desktopEntity.bkColor = C64Color.white;

    // the characters of the grid to the colours of the machine: {R: 'red', ...} -> {R: '#96282e', ...}
    var colors = {};
    Object.keys(SpriteData.colors).forEach((char) => {
      colors[char] = C64Color[SpriteData.colors[char]];
    });

    var sprite = new SpriteEntity(this.desktopEntity, 0, 0, false, false, 0, 0);
    sprite.setGraphicsData({sprite: SpriteData.sprite, colors: colors});
    // in the middle of the desktop: the sprite knows its size once it has its data
    sprite.x = Math.floor((this.desktopWidth-sprite.width)/2);
    sprite.y = Math.floor((this.desktopHeight-sprite.height)/2);
    this.desktopEntity.addEntity(sprite);
  } // init

} // SpriteModel
