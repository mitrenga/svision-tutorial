const { AbstractModel } = await import('./svision/js/abstractModel.js?ver='+window.srcVersion);
const { SceneEntity } = await import('./svision/js/platform/scene3D/sceneEntity.js?ver='+window.srcVersion);
const { Mesh } = await import('./svision/js/platform/scene3D/mesh.js?ver='+window.srcVersion);
const { SpriteData } = await import('./spriteData.js?ver='+window.srcVersion);
// begin code

/**
 * A "sprite" in 3D: the same kind of data as on the raster platforms — a
 * grid of characters, one per pixel (spriteData.js) — but every run of
 * pixels in a row becomes a box, so the lettering is a solid plate of bricks
 * standing in the scene. It is centred on the origin, where the camera
 * looks, and turned a little about the vertical axis so its depth shows.
 * Nothing moves.
 */
export class SpriteModel extends AbstractModel {

  /** world units per pixel of the grid: 64 pixels are 16 units, three quarters of what the camera sees across */
  static get PIXEL() { return 0.25; }
  /** how deep the plate is, in pixels */
  static get DEPTH() { return 4; }
  /** the turn of the plate about the vertical axis, degrees: its right end goes away from the camera */
  static get YAW() { return 20; }

  constructor(app) {
    super(app);
    this.id = 'SpriteModel';
    this.view = null;
  } // constructor

  init() {
    super.init();
    this.desktopEntity.bkColor = false;   // the 3D picture shows through the overlay

    this.view = new SceneEntity(this.desktopEntity, 0, 0, this.desktopWidth, this.desktopHeight, '#ffffff', false);
    this.view.scene.setBackground('#0c1830');
    // straight at the origin from 10 units: at 60 degrees and 16:9 the picture there is 20.5 units across
    this.view.scene.setCamera({position: [0, 0, 10], target: [0, 0, 0], fov: 60, near: 0.1, far: 100});
    this.desktopEntity.addEntity(this.view);

    this.buildSprite(SpriteData.sprite);
  } // init

  /**
   * The grid as boxes: one for every run of '#' in a row, the grid centred
   * on the origin in the plane Z = 0 and then turned about Y — the boxes
   * turn the same way.
   * @param {string[]} grid - Top row first.
   */
  buildSprite(grid) {
    var s = SpriteModel.PIXEL, width = grid[0].length, height = grid.length;
    var yaw = SpriteModel.YAW*Math.PI/180, cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    var scene = this.view.scene;
    grid.forEach((row, r) => {
      var col = 0;
      while (col < width) {
        if (row[col] != '#') {
          col++;
          continue;
        }
        var start = col;
        while (col < width && row[col] == '#') {
          col++;
        }
        var x = ((start+col)/2-width/2)*s;        // the middle of the run
        var y = (height/2-r-0.5)*s;               // up from the middle row
        scene.mesh(Mesh.box((col-start)*s, s, SpriteModel.DEPTH*s), {
          transform: {position: [x*cosY, y, -x*sinY], rotation: [0, SpriteModel.YAW, 0]},
          fill: '#ffffff', color: '#ffffff'
        });
      }
    });
  } // buildSprite

  /**
   * The view fills the desktop, on init and on every resize.
   */
  resizeModel() {
    super.resizeModel();
    this.view.width = this.desktopWidth;
    this.view.height = this.desktopHeight;
    this.drawModel();                 // once more with the new size (super drew before it was known)
  } // resizeModel

} // SpriteModel
