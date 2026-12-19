const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { VGAPalette } = await import('./svision/js/platform/canvas2D/vga/vgaPalette.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the VGA platform: a lettering as one SpriteEntity in the
 * middle of the desktop. The data is a grid of characters, one per pixel
 * (spriteData.js), and a palette says which register of the 256 a character
 * is: the letters run through the 24 hues of the BIOS's default palette from
 * left to right, their shadow through the same hues of the dark ring. A
 * pixel of mode 13h is 1.2 times as tall as wide, and the grid is made for
 * that.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();

    // a black screen and border, as the DOS prompt
    var palette = VGAPalette.defaultPalette();
    this.borderEntity.bkColor = palette.cssColor(0);
    this.desktopEntity.bkColor = palette.cssColor(0);

    // 'a'-'x' are registers 32-55 (the bright hues), 'A'-'X' registers 104-127 (the same hues, dark)
    var colors = {};
    for (var hue = 0; hue < 24; hue++) {
      colors[String.fromCharCode(97+hue)] = palette.cssColor(32+hue);
      colors[String.fromCharCode(65+hue)] = palette.cssColor(104+hue);
    }

    var sprite = new SpriteEntity(this.desktopEntity, 0, 0, false, false, 0, 0);
    sprite.setGraphicsData({sprite: SpriteData.sprite, colors: colors});
    // in the middle of the desktop: the sprite knows its size once it has its data
    sprite.x = Math.floor((this.desktopWidth-sprite.width)/2);
    sprite.y = Math.floor((this.desktopHeight-sprite.height)/2);
    this.desktopEntity.addEntity(sprite);
  } // init

} // SpriteModel
