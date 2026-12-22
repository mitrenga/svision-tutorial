const { AbstractAudioManager } = await import('./svision/js/audio/abstractAudioManager.js?ver='+window.srcVersion);
const { AudioChipHandler } = await import('./svision/js/audio/audioChipHandler.js?ver='+window.srcVersion);
const { AudioSilentHandler } = await import('./svision/js/audio/audioSilentHandler.js?ver='+window.srcVersion);
const { MusicData } = await import('./musicData.js?ver='+window.srcVersion);
const { PreludeTune } = await import('./preludeTune.js?ver='+window.srcVersion);
// begin code

/**
 * One bus, `music`, of a sound chip driven by register writes: the model of
 * the chip runs on the audio thread (AudioChipHandler) and plays a script —
 * the writes of the whole piece, frame by frame, as `PreludeTune` lays the
 * score out for this chip. The chip, its clock and the timing of the frames
 * are the tune's (`busOptions`), so the model of the demo opens the bus
 * without knowing what plays on it.
 *
 * A browser without the AudioWorklet gets the silent handler: nothing
 * sounds, the demo still counts the bars.
 */
export class AudioManager extends AbstractAudioManager {

  constructor(app) {
    super(app);
    this.id = 'AudioManager';
    /** the script, made when the piece is first played */
    this.script = false;
    /** when the first note sounds, on the clock of performance.now(); false until the piece was handed to the bus */
    this.startedAt = false;
  } // constructor

  createAudioHandler(bus, options) {
    if (this.unsupportedAudioBus !== false) {
      return new AudioSilentHandler(this.app);
    }
    return new AudioChipHandler(this.app);
  } // createAudioHandler

  /**
   * Opens a bus with the options of the tune's chip under whatever the caller asks for.
   * @param {string} bus - The bus.
   * @param {Object} options - Bus options.
   */
  openBus(bus, options) {
    super.openBus(bus, Object.assign({}, PreludeTune.busOptions(), options));
  } // openBus

  /**
   * The script of the piece. The manager asks for it at the moment it hands
   * the sound to the bus — after the context is running and the chip is
   * loaded — so that moment, and the latency of the stream, is when the
   * piece starts.
   * @param {string} bus - The bus.
   * @param {string} sound - 'prelude'.
   * @param {Object} options - Playback options.
   * @returns {Object} `{script}`: the frames of register writes.
   */
  audioData(bus, sound, options) {
    if (this.script === false) {
      this.script = {script: PreludeTune.script(MusicData)};
    }
    this.startedAt = performance.now()+PreludeTune.busOptions().latency*1000;
    return this.script;
  } // audioData

} // AudioManager
