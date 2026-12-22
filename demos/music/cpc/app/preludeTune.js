// begin code

/**
 * The prelude for the **AY-3-8912** of an Amstrad CPC: three square-wave
 * channels, each with a tone period of 12 bits and a level of 16 steps. Three
 * voices are exactly what the piece is written in, so here it plays as it
 * stands in the score: channel A holds the bass for the half bar, channel B
 * the second note under the figure, channel C plays the figure.
 *
 * The chip has no envelope a voice of its own could use (it has one, shared),
 * so the notes are shaped the way the players of the machine did it: the
 * program writes the level again every frame or so, a step lower, and the
 * note fades.
 *
 * What comes out is a script for the chip handler: frame by frame, the
 * register writes `[line, register, value]`, all at the start of the frame —
 * a player called from the frame interrupt.
 */
export class PreludeTune {

  /** the AY of a CPC is clocked at 1 MHz */
  static get CLOCK() { return 1000000; }

  /**
   * How a voice fades: the level a note starts at, the frames a step down
   * takes and the level it stops at.
   */
  static get VOICES() {
    return [
      {channel: 0, level: 12, hold: 16, floor: 8},     // the bass
      {channel: 1, level: 11, hold: 14, floor: 8},     // the second note
      {channel: 2, level: 13, hold: 3, floor: 9}       // the figure
    ];
  } // VOICES

  /**
   * The options of the bus: the chip, its source and the timing of the stream.
   * @returns {Object}
   */
  static busOptions() {
    return {
      chip: 'AY', chipSource: 'audio/chip/ay.js', clock: PreludeTune.CLOCK,
      rate: 50, lines: 312, latency: 0.06, gain: 0.8
    };
  } // busOptions

  /**
   * The tone period of a frequency: f = clock / (16 * period).
   * @param {number} hz - The frequency.
   * @returns {number} 1 to 4095.
   */
  static period(hz) {
    return Math.max(1, Math.min(4095, Math.round(PreludeTune.CLOCK/(16*hz))));
  } // period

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
    frames[0].push([0, 7, 0x38]);                          // the mixer: three tones, no noise
    music.notes.forEach((note) => {
      var voice = PreludeTune.VOICES[note[3]];
      var start = note[0]*music.framesPerStep;
      var length = note[1]*music.framesPerStep;
      var period = PreludeTune.period(music.hz(note[2]));
      frames[start].push([0, voice.channel*2, period & 0xFF], [0, voice.channel*2+1, period >> 8]);
      var last = -1;
      for (var age = 0; age < length; age++) {
        var level = Math.max(voice.floor, voice.level-Math.floor(age/voice.hold));
        if (level != last) {
          frames[start+age].push([0, 8+voice.channel, level]);
          last = level;
        }
      }
      // the end of the note; a note that follows at once writes its own level after this
      frames[start+length].push([0, 8+voice.channel, 0]);
    });
    return frames;
  } // script

} // PreludeTune
