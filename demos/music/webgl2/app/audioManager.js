const { AbstractAudioManager } = await import('./svision/js/audio/abstractAudioManager.js?ver='+window.srcVersion);
const { AudioOscillatorHandler } = await import('./svision/js/audio/audioOscillatorHandler.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
const { PreludeTune } = await import('./preludeTune.js?ver='+window.srcVersion);
// begin code

/**
 * One bus, `music`, of the library's synthesiser: the oscillator handler
 * takes a score (`PreludeTune.score`) and builds every note of it from Web
 * Audio nodes as its time comes.
 */
export class AudioManager extends AbstractAudioManager {

  constructor(app) {
    super(app);
    this.id = 'AudioManager';
    // a larger audio buffer: music first, a later start does not matter
    this.latencyHint = 'playback';
    /** when the first note sounds, on the clock of performance.now(); false until the piece was handed to the bus */
    this.startedAt = false;
  } // constructor

  createAudioHandler(bus, options) {
    return new AudioOscillatorHandler(this.app);
  } // createAudioHandler

  /**
   * The score of the piece, made anew for every playing (the handler keeps
   * its place in it). The manager asks for it at the moment it hands the
   * sound to the bus, so that moment is when the piece starts.
   * @param {string} bus - The bus.
   * @param {string} sound - 'prelude'.
   * @param {Object} options - Playback options.
   * @returns {Object} The score.
   */
  audioData(bus, sound, options) {
    this.startedAt = performance.now()+100;   // the handler's pre-roll before the first note
    return PreludeTune.score(MusicData);
  } // audioData

} // AudioManager
