const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the arcade platform: a lettering as one SpriteEntity in the
 * middle of the desktop. The data is a grid of characters, one per pixel
 * (spriteData.js), and a palette says which colour a character is: three
 * bands down the height, the way strips of coloured film on the glass
 * coloured the white picture of an early cabinet.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
  } // constructor

  init() {
    super.init();

    // the black screen of the cabinet
    this.borderEntity.bkColor = '#000000';
    this.desktopEntity.bkColor = '#000000';

    var sprite = new SpriteEntity(this.desktopEntity, 0, 0, false, false, 0, 0);
    sprite.setGraphicsData({sprite: SpriteData.sprite, colors: {R: '#ff4040', W: '#ffffff', G: '#40ff40'}});
    // in the middle of the desktop: the sprite knows its size once it has its data
    sprite.x = Math.floor((this.desktopWidth-sprite.width)/2);
    sprite.y = Math.floor((this.desktopHeight-sprite.height)/2);
    this.desktopEntity.addEntity(sprite);
  } // init

} // SpriteModel
