const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { SNESColor } = await import('./svision/js/platform/canvas2D/snes/snesColor.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the Super Nintendo platform: a lettering as one SpriteEntity
 * in the middle of the desktop. The data is a grid of characters, one per
 * pixel (spriteData.js), and a palette says which colour a character is —
 * here 15-bit words as the console's CGRAM holds them, the four letters in
 * the colours of the pad's four buttons. This is the library's free sprite;
 * the objects of the PPU, with their tiles, OAM and limits per line, are in
 * the demo.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();

    // a black screen (the border of a television is black)
    this.borderEntity.bkColor = '#000000';
    this.desktopEntity.bkColor = '#000000';

    // red, yellow, green and blue of the buttons, and a dark grey shadow, components 0-31
    var colors = {
      R: SNESColor.rgb(SNESColor.value(28, 4, 6)),
      Y: SNESColor.rgb(SNESColor.value(31, 26, 2)),
      G: SNESColor.rgb(SNESColor.value(2, 22, 10)),
      B: SNESColor.rgb(SNESColor.value(6, 10, 29)),
      S: SNESColor.rgb(SNESColor.value(9, 9, 11))
    };

    var sprite = new SpriteEntity(this.desktopEntity, 0, 0, false, false, 0, 0);
    sprite.setGraphicsData({sprite: SpriteData.sprite, colors: colors});
    // in the middle of the desktop: the sprite knows its size once it has its data
    sprite.x = Math.floor((this.desktopWidth-sprite.width)/2);
    sprite.y = Math.floor((this.desktopHeight-sprite.height)/2);
    this.desktopEntity.addEntity(sprite);
  } // init

} // SpriteModel
