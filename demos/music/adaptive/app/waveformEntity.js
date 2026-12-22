const { AbstractEntity } = await import('./svision/js/abstractEntity.js?ver='+window.srcVersion);
// begin code

/**
 * The course of a recording as a picture: one column for every pixel of the
 * entity's width, as tall as the loudest sample of the stretch of the
 * recording that falls on it, drawn up and down from the middle line. The
 * columns the playing has passed are in another colour, so the picture is
 * the progress bar as well.
 *
 * The columns are scaled to the loudest place of the recording, so a quiet
 * one fills the height too. They are counted again when the width changes
 * (the desktop of the adaptive platform follows the window).
 */
export class WaveformEntity extends AbstractEntity {

  /**
   * @param {AbstractEntity} parentEntity
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @param {string} penColor - The colour of what is still to play.
   * @param {string} playedColor - The colour of what was played.
   */
  constructor(parentEntity, x, y, width, height, penColor, playedColor) {
    super(parentEntity, x, y, width, height, penColor, false);
    this.id = 'WaveformEntity';
    this.playedColor = playedColor;
    /** the samples of the recording (one channel), null for none */
    this.samples = null;
    /** the columns: the peak of each, 0..1 */
    this.peaks = [];
    /** how much of the recording was played, 0..1 */
    this.progress = 0;
  } // constructor

  /**
   * The recording to draw.
   * @param {Float32Array|null} samples - One channel of it, null to draw nothing.
   */
  setSamples(samples) {
    this.samples = samples;
    this.peaks = [];
  } // setSamples

  /**
   * The peaks of the columns for the width the entity has now.
   */
  countPeaks() {
    var columns = Math.max(1, Math.floor(this.width));
    var per = this.samples.length/columns;
    var top = 0;
    this.peaks = [];
    for (var c = 0; c < columns; c++) {
      var peak = 0;
      for (var i = Math.floor(c*per), end = Math.min(this.samples.length, Math.floor((c+1)*per)); i < end; i++) {
        var v = Math.abs(this.samples[i]);
        if (v > peak) {
          peak = v;
        }
      }
      this.peaks.push(peak);
      top = Math.max(top, peak);
    }
    if (top > 0) {
      this.peaks = this.peaks.map((peak) => peak/top);
    }
  } // countPeaks

  drawEntity() {
    if (this.hide == true) {
      return;
    }
    super.drawEntity();
    if (this.samples === null) {
      return;
    }
    if (this.peaks.length != Math.max(1, Math.floor(this.width))) {
      this.countPeaks();
    }
    var middle = Math.floor(this.height/2);
    var played = this.progress*this.peaks.length;
    this.peaks.forEach((peak, c) => {
      var half = Math.max(1, Math.round(peak*middle));     // silence is a line
      this.app.layout.paint(this, c, middle-half, 1, 2*half, (c < played) ? this.playedColor : this.penColor);
    });
  } // drawEntity

} // WaveformEntity
