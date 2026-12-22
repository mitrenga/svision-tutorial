// begin code

/**
 * The prelude the way a **Super Nintendo** plays music: no oscillators at
 * all. The console's S-DSP has eight voices, and each plays a short
 * **recorded sample**, looped, at whatever speed the pitch register says, at
 * 32 000 samples a second, with a volume envelope of its own. An echo — a
 * delay line with feedback, the sound of the machine — lies over all of them.
 *
 * ★ The library has no model of the S-DSP yet (R-050: its step 1 is the
 * picture), so this file is **not the chip**: it is what the chip does,
 * written out in plain code, and the result is one long recording that the
 * sample handler plays. What is kept of the machine:
 *
 *   the sample   one period of a soft, organ-like wave, 64 samples long and
 *                looped — so at the pitch `$1000` (one sample of it for one
 *                of the output) it sounds at 32 000 / 64 = 500 Hz
 *   the pitch    a 14-bit register, `$1000` the sample's own speed: a note
 *                is `f / 500 * $1000`, rounded — 0.4 cents fine
 *   the voices   eight, taken in turns: every note gets the next voice and
 *                rings until that voice is needed again, eight notes later
 *   the envelope a fast attack, then an exponential decay while the key is
 *                down and a faster one after it is released
 *   the echo     192 ms (the delay register at 12), feedback and a low-pass
 *                filter in the loop
 *
 * What is not kept: the samples of the console are packed four bits a sample
 * (BRR) and read through a Gaussian interpolation of four points; here the
 * sample is plain numbers read with a linear one.
 */
export class PreludeTune {

  /** samples a second the S-DSP produces */
  static get RATE() { return 32000; }
  /** the voices of the chip */
  static get VOICES() { return 8; }
  /** the length of the looped sample: one period */
  static get LOOP() { return 64; }
  /** the level of a voice: eight of them may ring at once */
  static get LEVEL() { return 0.11; }
  /** the envelope, in seconds: the attack, the time the level falls to 1/e with the key down, and after it is up */
  static get ATTACK() { return 0.006; }
  static get DECAY() { return 1.1; }
  static get RELEASE() { return 0.35; }
  /** the echo: its delay in seconds (16 ms a step of the register, 12 steps), its feedback and its level */
  static get ECHO_DELAY() { return 0.192; }
  static get ECHO_FEEDBACK() { return 0.38; }
  static get ECHO_LEVEL() { return 0.32; }

  /**
   * The sample every voice plays: one period of a wave with a few
   * overtones, each weaker than the one before.
   * @returns {Float32Array} LOOP samples, -1..1.
   */
  static sample() {
    var harmonics = [1, 0.5, 0.28, 0.12, 0.08, 0.04];
    var wave = new Float32Array(PreludeTune.LOOP);
    var peak = 0;
    for (var i = 0; i < wave.length; i++) {
      for (var h = 0; h < harmonics.length; h++) {
        wave[i] += harmonics[h]*Math.sin(2*Math.PI*(h+1)*i/wave.length);
      }
      peak = Math.max(peak, Math.abs(wave[i]));
    }
    for (i = 0; i < wave.length; i++) {
      wave[i] /= peak;
    }
    return wave;
  } // sample

  /**
   * The pitch register of a frequency: `$1000` plays the sample at its own speed.
   * @param {number} hz - The frequency.
   * @returns {number} 14 bits.
   */
  static pitch(hz) {
    var own = PreludeTune.RATE/PreludeTune.LOOP;
    return Math.max(1, Math.min(0x3FFF, Math.round(hz/own*0x1000)));
  } // pitch

  /**
   * The whole piece as samples.
   * @param {Object} music - MusicData.
   * @param {Object} [options] - `echo`: false to leave the echo out (true by default).
   * @returns {{samples: Float32Array, sampleRate: number}} The recording, -1..1.
   */
  static render(music, options) {
    var rate = PreludeTune.RATE;
    var wave = PreludeTune.sample();
    var loop = wave.length;
    var step = music.stepSeconds()*rate;                   // samples a step
    var out = new Float32Array(Math.ceil((music.seconds()+2)*rate));
    var attack = PreludeTune.ATTACK*rate;
    var decay = Math.exp(-1/(PreludeTune.DECAY*rate));
    var release = Math.exp(-1/(PreludeTune.RELEASE*rate));
    music.notes.forEach((note, index) => {
      var from = Math.round(note[0]*step);
      var keyUp = Math.round((note[0]+note[1])*step);
      // the voice is taken again by the note eight notes on; the last ones ring out
      var again = music.notes[index+PreludeTune.VOICES];
      var until = Math.min(out.length, again ? Math.round(again[0]*step) : keyUp+2*rate);
      var advance = PreludeTune.pitch(music.hz(note[2]))/0x1000;    // samples of the loop for one of the output
      var position = 0, level = 0, peak = false;
      for (var i = from; i < until; i++) {
        if (!peak) {
          level += 1/attack;
          if (level >= 1) {
            level = 1;
            peak = true;
          }
        } else {
          level *= (i < keyUp) ? decay : release;
        }
        var whole = Math.floor(position);
        var a = wave[whole % loop], b = wave[(whole+1) % loop];
        out[i] += (a+(b-a)*(position-whole))*level*PreludeTune.LEVEL;
        position += advance;
        if (position >= loop) {
          position -= loop;
        }
      }
    });
    if (!options || options.echo !== false) {
      PreludeTune.echo(out);
    }
    return {samples: out, sampleRate: rate};
  } // render

  /**
   * The echo of the chip over a recording: what comes out of the delay line
   * is added to the sound, and — through a low-pass filter and the feedback
   * — goes into the line again together with the sound.
   * @param {Float32Array} out - The recording; changed.
   */
  static echo(out) {
    var delay = Math.round(PreludeTune.ECHO_DELAY*PreludeTune.RATE);
    var line = new Float32Array(delay);
    var at = 0, last = 0;
    for (var i = 0; i < out.length; i++) {
      var back = (line[at]+last)/2;                        // two taps of the filter: the mean of two samples
      last = line[at];
      line[at] = out[i]+back*PreludeTune.ECHO_FEEDBACK;
      out[i] += back*PreludeTune.ECHO_LEVEL;
      at = (at+1) % delay;
    }
  } // echo

} // PreludeTune
