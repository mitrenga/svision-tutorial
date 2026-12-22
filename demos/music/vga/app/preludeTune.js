// begin code

/**
 * The prelude for the **OPL2** (YM3812) of an AdLib or a Sound Blaster — the
 * sound of the DOS games of the VGA years: nine channels of FM synthesis, two
 * operators each. One sine wave (the modulator) bends the phase of another
 * (the carrier), which gives a tone rich in overtones out of two oscillators,
 * and each operator has an envelope the chip runs by itself.
 *
 * Nine channels are more than the piece has voices, so nothing is cut here:
 * **every note gets a channel of its own** and rings on after its key is
 * released, like a string with the dampers off. The instrument is the same on
 * all nine — a plucked, bright tone with a decay that never holds:
 *
 *   modulator   multiple 1, level -19.5 dB, attack 15, decay 4, feedback 2
 *   carrier     multiple 1, full level, attack 15, decay 3, sustain 4, release 4
 *
 *   channel 0       the bass, its key down for the half bar
 *   channel 1       the second note, its key down under the figure
 *   channels 2-8    the figure, a channel after another: a note's key is
 *                   down for its sixteenth, and it fades through the next six
 *
 * What comes out is a script for the chip handler: frame by frame, the
 * register writes `[line, register, value]` — as a player hooked on the
 * timer interrupt wrote them through ports 388h and 389h.
 */
export class PreludeTune {

  /** the operators of the nine channels: the modulator's offset; the carrier is 3 above */
  static get OPERATORS() { return [0, 1, 2, 8, 9, 10, 16, 17, 18]; }
  /** the first and the last channel the figure goes round */
  static get FIGURE_FIRST() { return 2; }
  static get FIGURE_LAST() { return 8; }
  /** the sample rate of the chip, which its frequency numbers count against */
  static get CHIP_RATE() { return 3579545/72; }

  /**
   * The options of the bus: the chip, its sources (the model and its adapter
   * to the stream) and the timing of the stream.
   * @returns {Object}
   */
  static busOptions() {
    return {
      chip: 'OPL2Chip', chipSource: ['audio/chip/opl2.js', 'audio/chip/opl2Chip.js'],
      rate: 50, lines: 312, latency: 0.06, gain: 0.6
    };
  } // busOptions

  /**
   * The block and the frequency number of a frequency:
   * f = FNUM * rate / 2^(20 - block); the lowest block the number fits in.
   * @param {number} hz - The frequency.
   * @returns {{block: number, fnum: number}}
   */
  static pitch(hz) {
    for (var block = 0; block < 8; block++) {
      var fnum = Math.round(hz*Math.pow(2, 20-block)/PreludeTune.CHIP_RATE);
      if (fnum < 1024) {
        return {block: block, fnum: fnum};
      }
    }
    return {block: 7, fnum: 1023};
  } // pitch

  /**
   * The whole piece as register writes.
   * @param {Object} music - MusicData.
   * @returns {Array[]} One list of `[line, register, value]` for every frame.
   */
  static script(music) {
    var frames = [];
    for (var f = 0; f <= music.frames(); f++) {
      frames.push([]);
    }
    frames[0].push([0, 0x01, 0x20]);                       // waveform select enabled (all sines here)
    PreludeTune.OPERATORS.forEach((modulator, channel) => {
      var carrier = modulator+3;
      frames[0].push(
        [0, 0x20+modulator, 0x01], [0, 0x40+modulator, 0x1A], [0, 0x60+modulator, 0xF4], [0, 0x80+modulator, 0x55], [0, 0xE0+modulator, 0x00],
        [0, 0x20+carrier, 0x01], [0, 0x40+carrier, 0x00], [0, 0x60+carrier, 0xF3], [0, 0x80+carrier, 0x44], [0, 0xE0+carrier, 0x00],
        [0, 0xC0+channel, 0x04]);                          // feedback 2, the modulator into the carrier
    });
    var turn = 0;
    var span = PreludeTune.FIGURE_LAST-PreludeTune.FIGURE_FIRST+1;
    music.notes.forEach((note) => {
      var channel = (note[3] == 2) ? PreludeTune.FIGURE_FIRST+(turn++ % span) : note[3];
      var start = note[0]*music.framesPerStep;
      var length = note[1]*music.framesPerStep;
      var pitch = PreludeTune.pitch(music.hz(note[2]));
      var high = (pitch.block << 2) | (pitch.fnum >> 8);
      // the key up and down again in one frame, a line apart: the envelope starts anew
      frames[start].push([0, 0xB0+channel, high], [0, 0xA0+channel, pitch.fnum & 0xFF], [1, 0xB0+channel, 0x20 | high]);
      frames[start+length-1].push([300, 0xB0+channel, high]);            // the key up: the release
    });
    // a key released and another pressed in one frame were written in the order of the notes: put them in the order of the lines
    frames.forEach((writes) => writes.sort((a, b) => a[0]-b[0]));
    return frames;
  } // script

} // PreludeTune
