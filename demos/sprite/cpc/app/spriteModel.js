const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { CPCColor } = await import('./svision/js/platform/canvas2D/cpc/cpcColor.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the Amstrad CPC platform: the badge of the machine as one
 * SpriteEntity in the middle of the desktop. The data is a grid of
 * characters, one per pixel (spriteData.js), and a palette says which of the
 * 27 colours of the gate array a character is. The sprite is drawn over the
 * desktop pixel by pixel; it is not in the video memory and takes no pens.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();

    // the blue paper of the machine switched on, the border bright blue so the screen can be told from it
    this.borderEntity.bkColor = CPCColor.brightBlue;
    this.desktopEntity.bkColor = CPCColor.blue;

    // the characters of the grid to the colours of the machine: {W: 'brightWhite', ...} -> {W: '#ffffff', ...}
    var colors = {};
    Object.keys(SpriteData.colors).forEach((char) => {
      colors[char] = CPCColor[SpriteData.colors[char]];
    });

    var sprite = new SpriteEntity(this.desktopEntity, 0, 0, false, false, 0, 0);
    sprite.setGraphicsData({sprite: SpriteData.sprite, colors: colors});
    // in the middle of the desktop: the sprite knows its size once it has its data
    sprite.x = Math.floor((this.desktopWidth-sprite.width)/2);
    sprite.y = Math.floor((this.desktopHeight-sprite.height)/2);
    this.desktopEntity.addEntity(sprite);
  } // init

} // SpriteModel
