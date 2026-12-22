// begin code

/**
 * The prelude for the **AY-3-8910** of an arcade board — the sound chip of
 * many a raster cabinet of the early eighties (Stinger carries three of
 * them, clocked at 1.536 MHz, as here). The chip is the one of the Amstrad
 * CPC, and this demo plays the same notes another way, to show what else the
 * three channels can do:
 *
 *   channel A      the bass, with the chip's own **envelope generator**: its
 *                  level register says "take the envelope" (bit 4) and a
 *                  write of the shape register starts a ramp down, so the
 *                  bass fades without the program touching it again
 *   channels B, C  all the other notes in turns — B, C, B, C … — each left
 *                  ringing while the next one sounds, so two notes of the
 *                  broken chord always overlap, as on a music box
 *
 * The envelope is one for the whole chip, which is why only one voice has it.
 *
 * What comes out is a script for the chip handler: frame by frame, the
 * register writes `[line, register, value]`, all at the start of the frame —
 * a player called from the frame interrupt.
 */
export class PreludeTune {

  /** the clock of the AYs on the Stinger board */
  static get CLOCK() { return 1536000; }
  /** the envelope period: one ramp of 16 steps takes 256 * period / clock seconds — 6 s, so a half bar loses 5 steps */
  static get ENVELOPE() { return 36000; }
  /** steps a note of channels B and C rings */
  static get RING() { return 2; }
  /** the level such a note starts at, the frames a step down takes and the level it stops at */
  static get LEVEL() { return 13; }
  static get HOLD() { return 2; }
  static get FLOOR() { return 6; }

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
    for (var f = 0; f <= music.frames()+PreludeTune.RING*music.framesPerStep; f++) {
      frames.push([]);
    }
    frames[0].push([0, 7, 0x38],                                          // the mixer: three tones, no noise
                   [0, 11, PreludeTune.ENVELOPE & 0xFF], [0, 12, PreludeTune.ENVELOPE >> 8],
                   [0, 8, 0x10]);                                         // channel A takes the envelope
    var turn = 0;
    var others = music.notes.filter((note) => note[3] != 0);
    music.notes.forEach((note) => {
      var start = note[0]*music.framesPerStep;
      var period = PreludeTune.period(music.hz(note[2]));
      if (note[3] == 0) {
        // the bass: the tone, and the envelope started again — one ramp down, then silence
        frames[start].push([0, 0, period & 0xFF], [0, 1, period >> 8], [0, 13, 0x09]);
        return;
      }
      var channel = 1+(turn++ % 2);
      // it rings until the channel's next note, or for RING steps, or — a held note — for its length
      var index = others.indexOf(note);
      var again = others[index+2];
      var end = note[0]+Math.max(note[1] > PreludeTune.RING ? note[1] : 0, PreludeTune.RING);
      if (again && again[0] < end) {
        end = again[0];
      }
      var length = (end-note[0])*music.framesPerStep;
      frames[start].push([0, channel*2, period & 0xFF], [0, channel*2+1, period >> 8]);
      var last = -1;
      for (var age = 0; age < length; age++) {
        var level = Math.max(PreludeTune.FLOOR, PreludeTune.LEVEL-Math.floor(age/PreludeTune.HOLD));
        if (level != last) {
          frames[start+age].push([0, 8+channel, level]);
          last = level;
        }
      }
      // the end of the note; a note that follows at once writes its own level after this
      frames[start+length].push([0, 8+channel, 0]);
    });
    return frames;
  } // script

} // PreludeTune
