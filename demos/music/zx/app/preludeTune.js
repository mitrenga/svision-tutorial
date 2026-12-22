// begin code

/**
 * The prelude for the **beeper** of a ZX Spectrum, played the way the title
 * screen of Manic Miner plays its tune: one loop with **two counters**, each
 * of which flips the speaker bit of port `$FE` when it runs out and starts
 * again. Two square waves share the one bit — not added, but XORed — and
 * that is the colour of the sound.
 *
 * The tune is data, three bytes a row as in the game: how long (in 256
 * passes of the loop) and the two counters.
 *
 *     next:  LD A,(HL) : duration        loop:  OUT ($FE),A
 *            LD C,A  : LD B,0                   DEC D : JR NZ,skip1
 *            LD D,(counter 1)                   LD D,(counter 1) : XOR 24
 *            LD E,(counter 2)            skip1: DEC E : JR NZ,skip2
 *                                               LD E,(counter 2) : XOR 24
 *                                        skip2: DJNZ loop : DEC C : JR NZ,loop
 *
 * Here the first counter plays the note of the piece — one at a time, each
 * until the next begins — and the second counter is **one more than the
 * first**: two waves a hair apart that beat against each other, as most rows
 * of the game's tune are. (With {@link PreludeTune.HELD_BASS} the second
 * counter holds the bass of the bar under the note instead, as the score
 * holds it.)
 *
 * What the routine cannot do, it does not do here either:
 *  - a counter is a byte, so a wave cannot be slower than 255 passes a half
 *    period, 123 Hz: the bass notes below B2 — 29 of the 67 — sound an octave higher;
 *  - a half period is a whole number of passes, so the high notes are out
 *    of tune — up to a quarter of a semitone at the top of the piece.
 *
 * What comes out is a script for the chip handler: frame by frame, the writes
 * of the port `[T state, register, byte]` where the loop would have made them.
 */
export class PreludeTune {

  /** T states a second: the clock of the Z80 in a 48K Spectrum */
  static get CLOCK() { return 3500000; }
  /** the second counter: false = the first plus one, true = the bass of the bar */
  static get HELD_BASS() { return false; }
  /** the duration byte of a sixteenth: 54 * 256 passes of the loop */
  static get STEP() { return 54; }
  /**
   * T states of a pass of the loop. The loop of the game takes about 56; this
   * is the value at which a duration of {@link PreludeTune.STEP} is exactly a
   * sixteenth of the piece (55.7), so the screen and the sound keep together.
   */
  static passTStates(music) {
    return music.framesPerStep*PreludeTune.CLOCK/music.frameRate/(PreludeTune.STEP*256);
  } // passTStates

  /**
   * The options of the bus: the chip, its source and the timing of the stream —
   * a frame is a fiftieth of a second and a write is placed in it by T states.
   * @returns {Object}
   */
  static busOptions() {
    return {
      chip: 'Beeper', chipSource: 'audio/chip/beeper.js', clock: PreludeTune.CLOCK,
      rate: 50, lines: PreludeTune.CLOCK/50, latency: 0.06, gain: 0.12
    };
  } // busOptions

  /**
   * A note the routine can play: below B2 a counter would not fit a byte, so
   * the note goes up by octaves until it does.
   * @param {Object} music - MusicData.
   * @param {number} note - The MIDI note.
   * @returns {number} The MIDI note that sounds.
   */
  static playable(music, note) {
    while (PreludeTune.counter(music, note) > 255) {
      note += 12;
    }
    return note;
  } // playable

  /**
   * The counter of a note: passes of the loop in half a period.
   * @param {Object} music - MusicData.
   * @param {number} note - The MIDI note.
   * @returns {number}
   */
  static counter(music, note) {
    return Math.round(PreludeTune.CLOCK/(2*music.hz(note)*PreludeTune.passTStates(music)));
  } // counter

  /**
   * The tune as the data of the routine.
   * @param {Object} music - MusicData.
   * @param {Object} [options] - `voices: 1` leaves the second counter out (0 in its place), for measuring.
   * @returns {number[][]} Rows `[duration, counter 1, counter 2]`; a duration is a byte, a long note has more rows.
   */
  static data(music, options) {
    var one = options && options.voices == 1;
    var basses = music.notes.filter((note) => note[3] == 0);
    var rows = [];
    music.notes.forEach((note, i) => {
      var next = music.notes[i+1];
      // one note at a time: it sounds until the next one starts, the last one for its length
      var duration = ((next ? next[0] : note[0]+note[1])-note[0])*PreludeTune.STEP;
      var first = PreludeTune.counter(music, PreludeTune.playable(music, note[2]));
      var bass = PreludeTune.HELD_BASS && basses.find((b) => b[0] <= note[0] && note[0] < b[0]+b[1]);
      var second = bass ? PreludeTune.counter(music, PreludeTune.playable(music, bass[2])) : first;
      if (second == first) {
        second = first+1;                                  // two waves a hair apart
      }
      for (; duration > 0; duration -= 255) {
        rows.push([Math.min(duration, 255), first, one ? 0 : second]);
      }
    });
    return rows;
  } // data

  /**
   * The whole piece as writes of port `$FE`: the loop of the routine run over the data.
   * @param {Object} music - MusicData.
   * @param {Object} [options] - As for {@link PreludeTune.data}.
   * @returns {Array[]} One list of `[T state, 0, byte]` for every frame.
   */
  static script(music, options) {
    var units = PreludeTune.CLOCK/music.frameRate;         // T states a frame
    var pass = PreludeTune.passTStates(music);
    var frames = [];
    for (var f = 0; f <= music.frames(); f++) {
      frames.push([]);
    }
    var passes = Math.round(music.notes[0][0]*PreludeTune.STEP*256);
    var level = 0;
    var write = () => {
      var t = passes*pass;
      var frame = Math.min(Math.floor(t/units), frames.length-1);
      frames[frame].push([Math.min(Math.floor(t-frame*units), units-1), 0, level]);
    };
    PreludeTune.data(music, options).forEach((row) => {
      var d = row[1], e = row[2];
      for (var c = row[0]*256; c > 0; c--, passes++) {
        var before = level;
        if (--d == 0) {
          d = row[1];
          level ^= 0x10;
        }
        if (e && --e == 0) {
          e = row[2];
          level ^= 0x10;
        }
        if (level != before) {                             // both at once: the bit stays
          write();
        }
      }
    });
    if (level) {
      level = 0;                                           // the speaker at rest
      write();
    }
    return frames;
  } // script

} // PreludeTune
