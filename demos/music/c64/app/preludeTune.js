// begin code

/**
 * The prelude for the **SID 6581** of a Commodore 64: three voices, each with
 * a waveform of its own and an envelope the chip runs by itself. Three voices
 * are what the piece is written in, so it plays as it stands in the score —
 * and unlike on the AY the program does not shape the notes: it opens the
 * gate of a voice, the chip attacks, decays and sustains, and when the gate
 * closes it releases.
 *
 *   voice 1   the bass, a triangle — the soft wave, held for the half bar
 *   voice 2   the second note, a narrow pulse, held under the figure
 *   voice 3   the figure, a square pulse with a short decay
 *
 * The gate of a voice closes two frames before its next note, so the
 * envelope starts again from the release, as a player of the machine did it.
 * No filter: the 6581's differs from one machine to the next.
 *
 * What comes out is a script for the chip handler: frame by frame, the
 * register writes `[line, register, value]`, all at the start of the frame —
 * a player called from the raster interrupt.
 */
export class PreludeTune {

  /** the clock of a PAL machine */
  static get CLOCK() { return 985248; }
  /** frames the gate is closed before the next note of the voice */
  static get RELEASE() { return 2; }

  /**
   * The voices: the first register, the waveform bit of VCREG, the pulse
   * width (12 bits) and the envelope — attack/decay and sustain/release.
   */
  static get VOICES() {
    return [
      {base: 0, wave: 0x10, pulse: 0, attackDecay: 0x0B, sustainRelease: 0xA9},        // the bass: triangle
      {base: 7, wave: 0x40, pulse: 0x400, attackDecay: 0x0A, sustainRelease: 0x68},    // the second note: pulse 25 %
      {base: 14, wave: 0x40, pulse: 0x800, attackDecay: 0x08, sustainRelease: 0x58}    // the figure: pulse 50 %
    ];
  } // VOICES

  /**
   * The options of the bus: the chip, its source and the timing of the stream.
   * @returns {Object}
   */
  static busOptions() {
    return {
      chip: 'SID', chipSource: 'audio/chip/sid.js', clock: PreludeTune.CLOCK,
      rate: 50, lines: 312, latency: 0.06, gain: 0.4
    };
  } // busOptions

  /**
   * The frequency register of a frequency: f = FREQ * clock / 2^24.
   * @param {number} hz - The frequency.
   * @returns {number} 16 bits.
   */
  static frequency(hz) {
    return Math.min(0xFFFF, Math.round(hz*16777216/PreludeTune.CLOCK));
  } // frequency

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
    frames[0].push([0, 24, 0x0F]);                         // the volume full, no filter
    PreludeTune.VOICES.forEach((voice) => {
      frames[0].push([0, voice.base+2, voice.pulse & 0xFF], [0, voice.base+3, voice.pulse >> 8],
                     [0, voice.base+5, voice.attackDecay], [0, voice.base+6, voice.sustainRelease]);
    });
    music.notes.forEach((note) => {
      var voice = PreludeTune.VOICES[note[3]];
      var start = note[0]*music.framesPerStep;
      var length = note[1]*music.framesPerStep;
      var frequency = PreludeTune.frequency(music.hz(note[2]));
      frames[start].push([0, voice.base, frequency & 0xFF], [0, voice.base+1, frequency >> 8],
                         [0, voice.base+4, voice.wave | 0x01]);                    // the gate opens
      frames[start+length-PreludeTune.RELEASE].push([0, voice.base+4, voice.wave]);   // and closes
    });
    return frames;
  } // script

} // PreludeTune
