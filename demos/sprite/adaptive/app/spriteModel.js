const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SpriteEntity } = await import('./svision/js/platform/canvas2D/spriteEntity.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A sprite on the adaptive platform: a lettering as one SpriteEntity in the
 * middle of the desktop. The data is a grid of characters, one per pixel
 * (spriteData.js), and a palette says which colour a character is — the
 * platform has no machine behind it, so the colours are plain CSS colours.
 * The desktop follows the window, so the middle is found again on every
 * resize.
 */
export class SpriteModel extends AbstractModel {

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
    this.sprite = null;
  } // constructor

  init() {
    super.init();

    this.desktopEntity.bkColor = '#4f8fd6';   // light blue; white letters with a dark blue shadow
    this.sprite = new SpriteEntity(this.desktopEntity, 0, 0, false, false, 0, 0);
    this.sprite.setGraphicsData({sprite: SpriteData.sprite, colors: {W: '#ffffff', S: '#1f4f8f'}});
    this.desktopEntity.addEntity(this.sprite);
  } // init

  /**
   * The desktop follows the window: the layout sizes the desktop entity on
   * every resize (desktopWidth stays the platform's logical size), and the
   * sprite goes to its middle.
   */
  resizeModel() {
    super.resizeModel();
    this.sprite.x = Math.floor((this.desktopEntity.width-this.sprite.width)/2);
    this.sprite.y = Math.floor((this.desktopEntity.height-this.sprite.height)/2);
    this.drawModel();                 // once more in the new place (super drew before it was known)
  } // resizeModel

} // SpriteModel
