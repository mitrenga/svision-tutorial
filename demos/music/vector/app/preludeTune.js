// begin code

/**
 * The prelude for the **POKEY** of a vector cabinet — Battlezone, Red Baron,
 * Tempest and Asteroids Deluxe all carry the chip of the Atari computers next
 * to their discrete sound boards, in Battlezone clocked at 1.512 MHz, as
 * here. Four channels, each a divider of 8 bits: too few to play in tune, so
 * the channels are joined in pairs (`AUDCTL` bits 3 and 4) and the low half
 * of each is clocked with the chip clock itself (bits 5 and 6) — two dividers
 * of 16 bits, fine enough for any note. `AUDCTL = $78`.
 *
 * Four channels thus make two voices, and the piece is laid out for two:
 *
 *   channels 3+4   the bass, held for the half bar
 *   channels 1+2   everything else, one note after another — the second note
 *                  of the bar is not held under the figure, the figure cuts it
 *
 * The low half of a pair keeps an output of its own, far above hearing, so
 * its volume is 0 (`AUDC = $A0`); the high half plays (`$Ax`, a pure tone at
 * volume x). POKEY has no envelope: the program writes the volume again, a
 * step lower, and the note fades. The games of these boards used the chip
 * for effects; the notes here are the same as in the Atari 8-bit demo, only
 * the clock — and so every divider — differs.
 *
 * What comes out is a script for the chip handler: frame by frame, the
 * register writes `[line, register, value]`, all at the start of the frame.
 */
export class PreludeTune {

  /** the clock of the POKEY on the Battlezone board */
  static get CLOCK() { return 1512000; }

  /**
   * The two voices: the registers of the low and the high divider and of
   * their controls, the volume a note starts at, the frames a step down takes
   * and the volume it stops at.
   */
  static get VOICES() {
    return {
      bass: {low: 4, high: 6, lowControl: 5, control: 7, level: 8, hold: 20, floor: 5},
      flow: {low: 0, high: 2, lowControl: 1, control: 3, level: 10, hold: 2, floor: 6}
    };
  } // VOICES

  /**
   * The options of the bus: the chip, its source and the timing of the stream.
   * @returns {Object}
   */
  static busOptions() {
    return {
      chip: 'POKEY', chipSource: 'audio/chip/pokey.js', clock: PreludeTune.CLOCK,
      rate: 50, lines: 312, latency: 0.06, gain: 1.6
    };
  } // busOptions

  /**
   * The 16-bit divider of a frequency for a joined pair at the chip clock:
   * f = clock / (2 * (N + 7)).
   * @param {number} hz - The frequency.
   * @returns {number} 16 bits.
   */
  static divider(hz) {
    return Math.max(0, Math.min(0xFFFF, Math.round(PreludeTune.CLOCK/(2*hz))-7));
  } // divider

  /**
   * The whole piece as register writes.
   * @param {Object} music - MusicData.
   * @returns {Array[]} One list of `[line, register, value]` for every frame.
   */
  static script(music) {
    var voices = PreludeTune.VOICES;
    var frames = [];
    for (var f = 0; f <= music.frames(); f++) {
      frames.push([]);
    }
    // both pairs joined, both low halves at the chip clock; the low halves silent
    frames[0].push([0, 8, 0x78], [0, voices.bass.lowControl, 0xA0], [0, voices.flow.lowControl, 0xA0]);
    var flow = music.notes.filter((note) => note[3] != 0);
    music.notes.forEach((note) => {
      var voice = (note[3] == 0) ? voices.bass : voices.flow;
      var start = note[0]*music.framesPerStep;
      var end = note[0]+note[1];
      if (note[3] != 0) {
        // one voice for the rest: a note sounds until the next of them starts
        var next = flow[flow.indexOf(note)+1];
        if (next && next[0] < end) {
          end = next[0];
        }
      }
      var length = (end-note[0])*music.framesPerStep;
      var divider = PreludeTune.divider(music.hz(note[2]));
      frames[start].push([0, voice.low, divider & 0xFF], [0, voice.high, divider >> 8]);
      var last = -1;
      for (var age = 0; age < length; age++) {
        var level = Math.max(voice.floor, voice.level-Math.floor(age/voice.hold));
        if (level != last) {
          frames[start+age].push([0, voice.control, 0xA0 | level]);
          last = level;
        }
      }
      // the end of the note; a note that follows at once writes its own volume after this
      frames[start+length].push([0, voice.control, 0xA0]);
    });
    return frames;
  } // script

} // PreludeTune
