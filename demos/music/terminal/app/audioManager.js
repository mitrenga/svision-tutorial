const { AbstractAudioManager } = await import('./svision/js/audio/abstractAudioManager.js?ver='+window.srcVersion);
const { AudioOscillatorHandler } = await import('./svision/js/audio/audioOscillatorHandler.js?ver='+window.srcVersion);
const { IE15Terminal } = await import('./ie15Terminal.js?ver='+window.srcVersion);
// begin code

/**
 * One bus, `bell`, for the only sound a terminal has: the beeper that
 * answers the byte BEL. Its sound is the terminal's own business
 * (`IE15Terminal.bellScore()`: 2400 Hz for 400 ms, as in `tetris`) and is
 * played by the library's oscillator handler.
 */
export class AudioManager extends AbstractAudioManager {

  constructor(app) {
    super(app);
    this.id = 'AudioManager';
  } // constructor

  createAudioHandler(bus, options) {
    return new AudioOscillatorHandler(this.app);
  } // createAudioHandler

  /**
   * The score of a sound, made anew for every playing.
   * @param {string} bus - The bus.
   * @param {string} sound - 'bell'.
   * @param {Object} options - Playback options.
   * @returns {Object|boolean} The score, or false for an unknown sound.
   */
  audioData(bus, sound, options) {
    return (sound == 'bell') ? IE15Terminal.bellScore() : false;
  } // audioData

} // AudioManager
