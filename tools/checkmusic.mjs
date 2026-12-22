#!/usr/bin/env node
/**
 * Checks the demos of the topic `music` without a browser: plays every
 * arrangement of the prelude through the sound model it is written for and
 * measures the pitch of every note against the score.
 *
 *   node tools/checkmusic.mjs [-v] [platform ...]
 *
 * A demo that drives a chip (`app/preludeTune.js` with `script()`) is played
 * voice by voice: the score is cut down to the notes of one voice, the
 * tune's script of register writes goes through the library's ChipStream
 * into the chip model, and in the samples that come out the period of every
 * note is measured by autocorrelation. The demo of the SNES renders its
 * samples itself (`render()`), and is measured the same way. A demo that
 * hands the library's synthesiser a score (`score()`) has nothing to render
 * under Node — there the pitches of the score are compared with the notes.
 *
 * One line a check: what was expected and what came out. The report has the
 * shape of the `match*` tools — the number of checks and of differences —
 * and the exit code is the number of differences.
 */

import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const load = (file) => import(pathToFileURL(path.join(ROOT, file)).href);

await load('demos/music/zx/app/svision/tools/nodeEnv.mjs');   // must come first: the import headers read window.srcVersion
const { ChipStream } = await load('demos/music/zx/app/svision/js/audio/chip/chipStream.js');
const { MusicData } = await load('demos/music/zx/app/musicData.js');

const SAMPLE_RATE = 44100;
/**
 * How far a note may be from the score, in cents (hundredths of a semitone).
 * The CPC gets more: its AY divides 62.5 kHz by a whole number, and the F5 of
 * the piece falls between 89 and 90 — the machine itself plays it 9.5 cents
 * sharp.
 */
const TOLERANCE = {default: 8, cpc: 10, zx: 25};
/**
 * Demos that let the notes of the figure ring on over one another: there the
 * figure is measured in this many parts, every part a note in so many, so
 * that a note is the loudest thing in its stretch.
 */
const RINGING = {vga: 4, snes: 4};

/** the demos that drive a chip: the class of the chip and its file under svision/js */
const CHIPS = {
  zx: ['Beeper', 'audio/chip/beeper.js'],
  cpc: ['AY', 'audio/chip/ay.js'],
  c64: ['SID', 'audio/chip/sid.js'],
  atari8: ['POKEY', 'audio/chip/pokey.js'],
  vga: ['OPL2Chip', 'audio/chip/opl2Chip.js'],
  arcade: ['AY', 'audio/chip/ay.js'],
  vector: ['POKEY', 'audio/chip/pokey.js']
};
const RENDERED = ['snes'];
const SCORES = ['webgl2'];

const args = process.argv.slice(2);
const verbose = args.includes('-v');
const wanted = args.filter((a) => a != '-v');

let checks = 0, differences = 0;

function check(what, got, expected) {
  checks++;
  const same = JSON.stringify(got) === JSON.stringify(expected);
  if (!same) {
    differences++;
  }
  if (!same || verbose) {
    console.log((same ? '  ok   ' : '  DIFF ')+what+': '+JSON.stringify(got)+(same ? '' : ' expected '+JSON.stringify(expected)));
  }
}

/**
 * The score cut down to some of its notes.
 * @param {Function} keep - `(note) => boolean`.
 * @returns {Object} MusicData with those notes only.
 */
function part(keep) {
  return Object.assign({}, MusicData, {notes: MusicData.notes.filter(keep)});
}

/**
 * The period of the sound in a stretch of samples, near an expected one:
 * the lag at which the stretch is most like itself, refined by a parabola
 * through its neighbours.
 * @param {Float32Array} samples
 * @param {number} from - The first sample.
 * @param {number} count - How many.
 * @param {number} expected - The period looked for, in samples.
 * @returns {number} The period in samples, 0 when the stretch is silent.
 */
function periodOf(samples, from, count, expected) {
  var mean = 0;
  for (var i = 0; i < count; i++) {
    mean += samples[from+i];
  }
  mean /= count;
  var energy = 0;
  for (i = 0; i < count; i++) {
    energy += (samples[from+i]-mean)*(samples[from+i]-mean);
  }
  if (energy/count < 1e-8) {
    return 0;
  }
  // several periods apart, so that a fraction of a sample shows
  var periods = Math.max(1, Math.min(8, Math.floor(count/3/expected)));
  var centre = expected*periods;
  var low = Math.floor(centre*0.94), high = Math.ceil(centre*1.06);
  var span = count-high-1;
  var at = (lag) => {
    var sum = 0;
    for (var k = 0; k < span; k++) {
      sum += (samples[from+k]-mean)*(samples[from+k+lag]-mean);
    }
    return sum;
  };
  var best = low, bestValue = -Infinity, values = {};
  for (var lag = low; lag <= high; lag++) {
    values[lag] = at(lag);
    if (values[lag] > bestValue) {
      bestValue = values[lag];
      best = lag;
    }
  }
  var a = (best-1 in values) ? values[best-1] : at(best-1);
  var c = (best+1 in values) ? values[best+1] : at(best+1);
  var shift = (a-2*bestValue+c) != 0 ? 0.5*(a-c)/(a-2*bestValue+c) : 0;
  return (best+shift)/periods;
}

/**
 * Measures every note of a part in the samples of that part.
 * @param {string} what - The name of the part in the report.
 * @param {Float32Array} samples - The part rendered.
 * @param {number} rate - Samples a second.
 * @param {Object} music - The part.
 * @param {number} offset - Samples before the first note.
 * @param {Function} sounding - `(note, index) => steps` the note sounds alone, from its start.
 * @param {number} tolerance - Cents a note may be off.
 */
function measure(what, samples, rate, music, offset, sounding, tolerance) {
  var worst = 0, silent = 0, off = [];
  var perStep = music.stepSeconds()*rate;
  music.notes.forEach((note, index) => {
    var steps = sounding(note, index);
    var from = Math.round(offset+note[0]*perStep+0.025*rate);             // past the attack
    var count = Math.round(steps*perStep-0.05*rate);
    var expected = rate/music.hz(note[2]);
    var period = periodOf(samples, from, count, expected);
    if (period == 0) {
      silent++;
      return;
    }
    var cents = 1200*Math.log2(expected/period);
    worst = Math.max(worst, Math.abs(cents));
    if (Math.abs(cents) > tolerance) {
      off.push('step '+note[0]+' note '+note[2]+' '+cents.toFixed(1)+' c');
    }
  });
  check(what+': every one of the '+music.notes.length+' notes sounds', silent, 0);
  check(what+': notes more than '+tolerance+' cents off the score', off.slice(0, 5), []);
  if (verbose) {
    console.log('       '+what+': the worst note is '+worst.toFixed(2)+' cents off');
  }
}

/**
 * How long a note of a part sounds before the next of the part starts, at most its length.
 */
function alone(music) {
  return (note, index) => {
    var next = music.notes[index+1];
    return Math.min(note[1], next ? next[0]-note[0] : note[1]);
  };
}

function toleranceOf(platform) {
  return (platform in TOLERANCE) ? TOLERANCE[platform] : TOLERANCE.default;
}

/**
 * The parts a demo is measured in: the bass, the second note, and the figure
 * — whole, or thinned out where its notes ring over one another (RINGING).
 * @param {string} platform
 * @returns {Object[]} `{name, music}`.
 */
function voiceParts(platform) {
  const parts = [
    {name: 'bass', music: part((note) => note[3] == 0)},
    {name: 'second note', music: part((note) => note[3] == 1)}
  ];
  const figure = MusicData.notes.filter((note) => note[3] == 2);
  const split = RINGING[platform] || 1;
  for (let k = 0; k < split; k++) {
    parts.push({name: 'figure'+(split > 1 ? ' '+(k+1)+'/'+split : ''),
                music: Object.assign({}, MusicData, {notes: figure.filter((note, i) => i % split == k)})});
  }
  return parts;
}

function peakOf(samples) {
  var low = Infinity, high = -Infinity;
  for (var i = 0; i < samples.length; i++) {
    low = Math.min(low, samples[i]);
    high = Math.max(high, samples[i]);
  }
  return [low, high];
}

for (const platform of Object.keys(CHIPS)) {
  if (wanted.length && !wanted.includes(platform)) {
    continue;
  }
  console.log(platform);
  const { PreludeTune } = await load('demos/music/'+platform+'/app/preludeTune.js');
  const chipModule = await load('demos/music/zx/app/svision/js/'+CHIPS[platform][1]);
  const chipClass = chipModule[CHIPS[platform][0]];
  const options = PreludeTune.busOptions();
  check(platform+': the bus names the chip', options.chip, CHIPS[platform][0]);

  const play = (music, tuneOptions) => {
    const script = PreludeTune.script(music, tuneOptions);
    const stream = new ChipStream(new chipClass(options.clock, SAMPLE_RATE), SAMPLE_RATE, options);
    stream.play(script, {});
    const out = new Float32Array(Math.ceil((music.seconds()+1)*SAMPLE_RATE));
    stream.render(out, 0, out.length);
    return {script: script, samples: out};
  };

  // the whole piece: the script covers it, its writes are in the frames of their notes
  const whole = play(MusicData);
  check(platform+': the script has a frame for every frame of the piece', whole.script.length >= MusicData.frames(), true);
  const stray = whole.script.filter((writes) => writes.some((w) => w.length != 3 || w[0] < 0 || w[0] >= options.lines)).length;
  check(platform+': frames with a write outside the frame', stray, 0);
  const peak = peakOf(whole.samples);
  check(platform+': the output stays within full scale at the bus gain',
        Math.max(Math.abs(peak[0]), Math.abs(peak[1]))*options.gain <= 1, true);
  if (verbose) {
    console.log('       '+platform+': '+whole.script.reduce((n, w) => n+w.length, 0)+' writes, output '
      +peak[0].toFixed(3)+' to '+peak[1].toFixed(3)+', at the bus gain '+(peak[1]*options.gain).toFixed(3));
  }

  // voice by voice: the pitch of every note
  const offset = options.latency*SAMPLE_RATE;
  voiceParts(platform).forEach((p) => {
    if (PreludeTune.playable) {
      // The ZX routine XORs two counters onto one bit: the pitch is measured with the
      // first counter alone, against the notes as the routine can play them (the notes
      // too low for a byte counter sound an octave higher), and the rows of the data
      // must add up to the part.
      const sounds = Object.assign({}, p.music, {notes: p.music.notes.map((note) =>
        [note[0], note[1], PreludeTune.playable(p.music, note[2]), note[3]])});
      const last = p.music.notes[p.music.notes.length-1];
      const rows = PreludeTune.data(p.music);
      check(platform+' '+p.name+': the durations of the rows add up to the part',
            rows.reduce((n, row) => n+row[0], 0), (last[0]+last[1]-p.music.notes[0][0])*PreludeTune.STEP);
      check(platform+' '+p.name+': rows with a byte out of range or two equal counters',
            rows.filter((row) => row.some((b) => b < 1 || b > 255) || row[1] == row[2]).length, 0);
      if (verbose) {
        console.log('       '+platform+' '+p.name+': '+rows.length+' rows, '
          +p.music.notes.filter((note, i) => sounds.notes[i][2] != note[2]).length+' notes an octave up');
      }
      measure(platform+' '+p.name, play(p.music, {voices: 1}).samples, SAMPLE_RATE, sounds, offset, alone(p.music), toleranceOf(platform));
      return;
    }
    measure(platform+' '+p.name, play(p.music).samples, SAMPLE_RATE, p.music, offset, alone(p.music), toleranceOf(platform));
  });
}

for (const platform of RENDERED) {
  if (wanted.length && !wanted.includes(platform)) {
    continue;
  }
  console.log(platform);
  const { PreludeTune } = await load('demos/music/'+platform+'/app/preludeTune.js');
  const whole = PreludeTune.render(MusicData);
  check(platform+': the samples cover the piece', whole.samples.length >= MusicData.seconds()*whole.sampleRate, true);
  const peak = peakOf(whole.samples);
  check(platform+': the output stays within full scale', Math.max(Math.abs(peak[0]), Math.abs(peak[1])) <= 1, true);
  if (verbose) {
    console.log('       '+platform+': '+whole.samples.length+' samples at '+whole.sampleRate+' Hz, output '
      +peak[0].toFixed(3)+' to '+peak[1].toFixed(3));
  }
  voiceParts(platform).forEach((p) => {
    const dry = PreludeTune.render(p.music, {echo: false});
    measure(platform+' '+p.name, dry.samples, dry.sampleRate, p.music, 0, alone(p.music), toleranceOf(platform));
  });
}

for (const platform of SCORES) {
  if (wanted.length && !wanted.includes(platform)) {
    continue;
  }
  console.log(platform);
  const { PreludeTune } = await load('demos/music/'+platform+'/app/preludeTune.js');
  const score = PreludeTune.score(MusicData);
  const tick = 60/score.tempo/4;
  check(platform+': a tick of the score is a step of the piece', Math.abs(tick-MusicData.stepSeconds()) < 1e-6, true);
  // every note of the score back to [step, length, cents off the note]
  const played = [];
  score.tracks.forEach((track) => {
    check(platform+': the track plays an instrument of the score', track.instrument in score.instruments, true);
    track.pattern.forEach((bar, index) => {
      bar.forEach((note) => {
        played.push([index*4*(score.beatsPerBar || 4)+note.tick, note.dur, note.pitch]);
      });
    });
  });
  played.sort((a, b) => a[0]-b[0]);
  check(platform+': the score has every note of the piece', played.length, MusicData.notes.length);
  const wrong = [];
  MusicData.notes.forEach((note, i) => {
    const p = played[i];
    if (!p || p[0] != note[0] || Math.abs(1200*Math.log2(p[2]/MusicData.hz(note[2]))) > 1) {
      wrong.push('step '+note[0]);
    }
  });
  check(platform+': notes at another step or pitch than in the piece', wrong.slice(0, 5), []);
}

console.log('checkmusic: '+checks+' checks, '+differences+' differences');
process.exit(differences);
