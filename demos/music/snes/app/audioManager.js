const { AbstractAudioManager } = await import('./svision/js/audio/abstractAudioManager.js?ver='+window.srcVersion);
const { AudioSampleHandler } = await import('./svision/js/audio/audioSampleHandler.js?ver='+window.srcVersion);
const { PCMSample } = await import('./svision/js/audio/pcmSample.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
const { PreludeTune } = await import('./preludeTune.js?ver='+window.srcVersion);
// begin code

/**
 * One bus, `music`, of recorded sound: the piece is rendered once into
 * samples at the 32 kHz of the console (`PreludeTune.render`) and played as
 * one recording by the sample handler, which leaves the resampling to the
 * browser. The library has no model of the S-DSP that could run on the audio
 * thread, as the chips of the other demos do.
 */
export class AudioManager extends AbstractAudioManager {

  constructor(app) {
    super(app);
    this.id = 'AudioManager';
    /** the recording, made when the piece is first played */
    this.sample = false;
    /** when the first note sounds, on the clock of performance.now(); false until the piece was handed to the bus */
    this.startedAt = false;
  } // constructor

  createAudioHandler(bus, options) {
    return new AudioSampleHandler(this.app);
  } // createAudioHandler

  /**
   * The recording of the piece. The manager asks for it at the moment it
   * hands the sound to the bus, so that moment is when the piece starts.
   * @param {string} bus - The bus.
   * @param {string} sound - 'prelude'.
   * @param {Object} options - Playback options.
   * @returns {PCMSample} The recording.
   */
  audioData(bus, sound, options) {
    if (this.sample === false) {
      var recording = PreludeTune.render(MusicData);
      this.sample = new PCMSample(recording.samples, recording.sampleRate);
    }
    this.startedAt = performance.now();
    return this.sample;
  } // audioData

} // AudioManager
