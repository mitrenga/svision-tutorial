const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { Atari8Color } = await import('./svision/js/platform/canvas2D/atari8/atari8Color.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the Atari 8-bit platform: the logo of the machine as one
 * SpriteEntity in the middle of the desktop. The logo has one colour, so the
 * sprite is mono: the grid (spriteData.js) marks its pixels with '#' and the
 * entity paints them in its pen colour — a register value of GTIA, hue and
 * luminance. The machine's own player/missile graphics are in the demo.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();

    // the colours of the OS's Graphics 0 as in Hello world: the field $94, the border a lighter
    // blue of the same hue ($98), the logo in the hue of the field with the luminance of the text ($9A)
    this.borderEntity.bkColor = Atari8Color.color(0x98);
    this.desktopEntity.bkColor = Atari8Color.color(0x94);

    var sprite = new SpriteEntity(this.desktopEntity, 0, 0, Atari8Color.color(0x9A), false, 0, 0);
    sprite.setGraphicsData({sprite: SpriteData.sprite});
    // in the middle of the desktop: the sprite knows its size once it has its data
    sprite.x = Math.floor((this.desktopWidth-sprite.width)/2);
    sprite.y = Math.floor((this.desktopHeight-sprite.height)/2);
    this.desktopEntity.addEntity(sprite);
  } // init

} // SpriteModel
