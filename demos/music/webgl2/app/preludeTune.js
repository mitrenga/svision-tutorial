// begin code

/**
 * The prelude for the **library's own synthesiser** — the oscillator handler
 * — on the instrument Bach wrote it for: a harpsichord. There is no chip
 * here and no register: the piece is handed over as a **score** — a tempo,
 * instruments described as data, and tracks of notes — and the handler
 * schedules the notes against the clock of the Web Audio and builds every one
 * of them from oscillators, a filter and an envelope.
 *
 * A harpsichord plucks its strings close to their end, which weakens the
 * fundamental against the overtones — the nasal, silvery tone — and has no
 * way to play louder or softer, so all the notes are alike. The instrument
 * here is the one of the library's sandbox: a string plucked a tenth of its
 * length from the end, a second choir an octave above it, a snap of noise
 * for the plectrum and a low-pass filter that closes as the note fades. A
 * key let go drops its damper at once, so — unlike on the piano of the
 * adaptive demo — only the notes that are held in the score ring: the bass
 * for the half bar and the second note under the figure.
 */
export class PreludeTune {

  /**
   * The spectrum of a string plucked at `position` of its length: the
   * overtones fall off slowly, and those with a node at the plectrum are
   * weakened.
   * @param {number} position - 0..1 along the string.
   * @returns {number[]} The amplitudes, the fundamental first.
   */
  static pluckSpectrum(position) {
    var harmonics = [];
    for (var n = 1; n <= 24; n++) {
      var comb = Math.abs(Math.sin(Math.PI*n*position));
      harmonics.push(Math.round((0.05+0.95*comb)/Math.pow(n, 0.6)*1000)/1000);
    }
    return harmonics;
  } // pluckSpectrum

  /**
   * A harpsichord voice.
   * @param {number} pan - Where it sits, -1 (left) to 1 (right).
   * @param {number} position - Where its plectrum plucks the string, 0..1.
   * @returns {Object} The instrument descriptor.
   */
  static harpsichord(pan, position) {
    return {
      class: 'OscillatorInstrument',
      osc: [
        {type: 'custom', harmonics: PreludeTune.pluckSpectrum(position)},                             // the 8' choir
        {type: 'custom', harmonics: PreludeTune.pluckSpectrum(position), detune: 1200, gain: 0.3}     // the 4' register
      ],
      filterEnv: {type: 'lowpass', from: 8000, to: 1400, decay: 0.7, Q: 0.4},
      keyTrack: {ref: 220, decay: 0.4},
      attackNoise: {gain: 0.55, decay: 0.006},
      env: {attack: 0.001, decay: 1.6, sustain: 0, release: 0.08},
      damp: true,
      pan: pan,
      gain: 0.16,
      reverbSend: true
    };
  } // harpsichord

  /**
   * The whole piece as a score of the oscillator handler: a tick is a
   * sixteenth, a bar of the pattern is a bar of the piece.
   * @param {Object} music - MusicData.
   * @returns {Object} The score.
   */
  static score(music) {
    var names = ['bass', 'second', 'figure'];
    var tracks = names.map((name) => ({instrument: name, pattern: []}));
    // one bar more than the piece has: the last chord is held past its bar
    var bars = Math.ceil(music.steps/music.stepsPerBar)+1;
    tracks.forEach((track) => {
      for (var bar = 0; bar < bars; bar++) {
        track.pattern.push([]);
      }
    });
    music.notes.forEach((note) => {
      var bar = Math.min(music.bars.length-1, Math.floor(note[0]/music.stepsPerBar));
      tracks[note[3]].pattern[bar].push({tick: note[0]-bar*music.stepsPerBar, pitch: music.hz(note[2]), dur: note[1]});
    });
    return {
      tempo: 60/(music.stepSeconds()*4),         // a tick is a quarter of a beat
      beatsPerBar: music.stepsPerBar/4,
      volume: 1,
      defaultDuration: 1,
      reverb: {seconds: 1.2, decay: 2.0, mix: 0.18},
      instruments: {
        bass: PreludeTune.harpsichord(-0.3, 0.1),
        second: PreludeTune.harpsichord(0, 0.11),
        figure: PreludeTune.harpsichord(0.3, 0.12)
      },
      tracks: tracks,
      repeat: false
    };
  } // score

} // PreludeTune
