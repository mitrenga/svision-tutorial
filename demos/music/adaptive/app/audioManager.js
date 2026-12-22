const { AbstractAudioManager } = await import('./svision/js/audio/abstractAudioManager.js?ver='+window.srcVersion);
const { AudioSampleHandler } = await import('./svision/js/audio/audioSampleHandler.js?ver='+window.srcVersion);
// begin code

/**
 * One bus, `music`, behind the sample handler of the library: here the piece
 * is not made from notes but **played from a recording** — a file the
 * browser decodes, `assets/prelude.opus` (Opus in Ogg, made from the
 * recording by `tools/mktune.mjs`).
 *
 * The file is fetched and decoded when the piece is first asked for
 * (`loadTune`), inside the player's key or tap, because the decoding needs
 * the audio context; decoded, it is kept. The fetching is done here and not
 * by the library's `loadSample`, to know the size of the file as well.
 */
export class AudioManager extends AbstractAudioManager {

  /** the recording, from the root of the demo */
  static get FILE() { return 'assets/prelude.opus'; }
  /** the loudness of the recording against the file: it is a quiet one */
  static get VOLUME() { return 1.44; }

  constructor(app) {
    super(app);
    this.id = 'AudioManager';
    // a larger audio buffer: music first, a later start does not matter
    this.latencyHint = 'playback';
    /** the decoded recording, null until it is loaded */
    this.sample = null;
    /** the size of the file as it came, in bytes; 0 until it is fetched */
    this.fileSize = 0;
    /** when the recording started, on the clock of performance.now(); false until it was handed to the bus */
    this.startedAt = false;
  } // constructor

  createAudioHandler(bus, options) {
    return (bus == 'music') ? new AudioSampleHandler(this.app) : false;
  } // createAudioHandler

  /**
   * The recording decoded and at hand.
   * @param {Function} done - `(ready: boolean) => void` — false when the file is not there or the browser does not decode it.
   */
  loadTune(done) {
    if (this.sample) {
      done(true);
      return;
    }
    var url = AudioManager.FILE+'?ver='+window.srcVersion;
    fetch(url).then((response) => {
      // a missing file behind the rewrite of the site is the page itself (200, text/html): not a sound
      var type = response.headers.get('content-type') || '';
      if (!response.ok || !/^(audio|video|application\/octet-stream)/.test(type)) {
        console.warn(url+': not a sound ('+(response.ok ? type : response.status)+')');
        return null;
      }
      return response.arrayBuffer();
    }).then((bytes) => {
      if (bytes === null) {
        done(false);
        return;
      }
      this.fileSize = bytes.byteLength;      // before the decoding: it takes the bytes away
      this.decodeSample(bytes, (sample) => {
        if (sample) {
          sample.volume = AudioManager.VOLUME;
        }
        this.sample = sample;
        done(!!sample);
      }, url);
    }).catch((error) => {
      console.error(error.message ? error.message : error);
      done(false);
    });
  } // loadTune

  /**
   * The recording as a sample. The manager asks for it at the moment it
   * hands the sound to the bus, so that moment is when the piece starts.
   * @param {string} bus - The bus.
   * @param {string} sound - 'prelude'.
   * @param {Object} options - Playback options.
   * @returns {Object|boolean} The sample, false when it is not loaded.
   */
  audioData(bus, sound, options) {
    if (!this.sample) {
      return false;
    }
    this.startedAt = performance.now();
    return this.sample;
  } // audioData

} // AudioManager
