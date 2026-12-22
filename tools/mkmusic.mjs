#!/usr/bin/env node
/**
 * Writes the score of the topic `music`: demos/music/<platform>/app/musicData.js,
 * the same file for every platform.
 *
 *   node tools/mkmusic.mjs [platform ...]
 *
 * The piece is the Prelude in C major, BWV 846, the first of the Well-Tempered
 * Clavier of J. S. Bach (1722; in the public domain). It suits every machine
 * because no two notes of it ever start together: a bar is a broken chord of
 * five notes, played as eight sixteenths and then once more,
 *
 *     1 2 3 4 5 3 4 5 | 1 2 3 4 5 3 4 5
 *
 * and the harmony is only what is left ringing. So a machine of one voice
 * plays the bare stream and nothing is missing; a machine of three plays it
 * as it is written — the first note held for the half bar, the second held
 * under the figure of the other three — and one of nine lets every note ring.
 *
 * The score here is the 35 bars of the autograph (without the bar Schwencke
 * added after bar 22): bars 1-32 are five notes each (BARS), bars 33 and 34
 * run free over a held bass (TAIL) and bar 35 is the closing chord, here
 * rolled upwards so that no two notes start together there either.
 *
 * What the file gives a demo is the notes as events `[step, length, note,
 * voice]` — a step is a sixteenth, a note is a MIDI number (60 is C4, 69 is
 * A4 = 440 Hz), a voice is 0 for the bass, 1 for the held second note, 2 for
 * the figure — and the tempo as frames: a step is 11 frames of a fiftieth of a
 * second, which makes a crotchet 68 to the minute and the piece 125 seconds.
 * How a machine plays them is the demo's own business.
 */

import { writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PLATFORMS = ['zx', 'c64', 'cpc', 'atari8', 'vga', 'terminal', 'snes', 'arcade', 'vector', 'webgl2', 'adaptive'];

/** frames a second the tempo is counted in, and frames a sixteenth */
const FRAME_RATE = 50;
const FRAMES_PER_STEP = 11;
const STEPS_PER_BAR = 16;
/** how long the last chord is held, in steps (a bar and a half: the fermata) */
const LAST_BAR_STEPS = 24;

/** bars 1-32: the five notes of the broken chord, bottom first */
const BARS = [
  'C4 E4 G4 C5 E5',   'C4 D4 A4 D5 F5',   'B3 D4 G4 D5 F5',   'C4 E4 G4 C5 E5',
  'C4 E4 A4 E5 A5',   'C4 D4 F#4 A4 D5',  'B3 D4 G4 D5 G5',   'B3 C4 E4 G4 C5',
  'A3 C4 E4 G4 C5',   'D3 A3 D4 F#4 C5',  'G3 B3 D4 G4 B4',   'G3 Bb3 E4 G4 C#5',
  'F3 A3 D4 A4 D5',   'F3 Ab3 D4 F4 B4',  'E3 G3 C4 G4 C5',   'E3 F3 A3 C4 F4',
  'D3 F3 A3 C4 F4',   'G2 D3 G3 B3 F4',   'C3 E3 G3 C4 E4',   'C3 G3 Bb3 C4 E4',
  'F2 F3 A3 C4 E4',   'F#2 C3 A3 C4 Eb4', 'Ab2 F3 B3 C4 D4',  'G2 F3 G3 B3 D4',
  'G2 E3 G3 C4 E4',   'G2 D3 G3 C4 F4',   'G2 D3 G3 B3 F4',   'G2 Eb3 A3 C4 F#4',
  'G2 E3 G3 C4 G4',   'G2 D3 G3 C4 F4',   'G2 D3 G3 B3 F4',   'C2 C3 G3 Bb3 E4'
];

/** bars 33 and 34: the bass, the second note, and the fourteen sixteenths over them */
const TAIL = [
  'C2 C3 F3 A3 C4 F4 C4 A3 C4 A3 F3 A3 F3 D3 F3 D3',
  'C2 B2 G4 B4 D5 F5 D5 B4 D5 B4 G4 B4 D4 F4 E4 D4'
];

/** bar 35: the last chord, rolled from the bottom */
const LAST = 'C2 C3 E4 G4 C5';

const SEMITONES = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};

/**
 * The MIDI number of a note name: C4 is 60.
 * @param {string} name - 'C4', 'F#2', 'Bb3'.
 * @returns {number}
 */
function midi(name) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!m) {
    throw new Error('not a note: '+name);
  }
  return 12*(Number(m[3])+1)+SEMITONES[m[1]]+(m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

/**
 * The events of the piece and, bar by bar, the note names to show.
 * @returns {{notes: number[][], bars: string[], steps: number}}
 */
function score() {
  const notes = [];
  const bars = [];
  let at = 0;
  BARS.forEach((bar) => {
    const n = bar.split(' ').map(midi);
    for (let half = 0; half < 2; half++) {
      const t = at+half*8;
      notes.push([t, 8, n[0], 0]);              // the bass, held for the half bar
      notes.push([t+1, 7, n[1], 1]);            // the second note, held under the figure
      [n[2], n[3], n[4], n[2], n[3], n[4]].forEach((note, i) => notes.push([t+2+i, 1, note, 2]));
    }
    bars.push(bar);
    at += STEPS_PER_BAR;
  });
  TAIL.forEach((bar) => {
    const n = bar.split(' ').map(midi);
    notes.push([at, 16, n[0], 0]);
    notes.push([at+1, 15, n[1], 1]);
    for (let i = 2; i < 16; i++) {
      notes.push([at+i, 1, n[i], 2]);
    }
    // what the bar shows: its notes without the repeats, in the order they first come
    bars.push(bar.split(' ').filter((name, i, all) => all.indexOf(name) === i).join(' '));
    at += STEPS_PER_BAR;
  });
  const last = LAST.split(' ').map(midi);
  notes.push([at, LAST_BAR_STEPS, last[0], 0]);
  notes.push([at+1, LAST_BAR_STEPS-1, last[1], 1]);
  notes.push([at+2, 1, last[2], 2]);
  notes.push([at+3, 1, last[3], 2]);
  notes.push([at+4, LAST_BAR_STEPS-4, last[4], 2]);
  bars.push(LAST);
  at += LAST_BAR_STEPS;
  notes.sort((a, b) => a[0]-b[0]);
  return {notes: notes, bars: bars, steps: at};
}

const s = score();

// no two notes start together — the property every arrangement stands on
s.notes.forEach((note, i) => {
  if (i > 0 && s.notes[i-1][0] === note[0]) {
    throw new Error('two notes start at step '+note[0]);
  }
});

const rows = [];
for (let i = 0; i < s.notes.length; i += 8) {
  rows.push('    '+s.notes.slice(i, i+8).map((n) => '['+n.join(',')+']').join(', '));
}

const text = `// begin code

/**
 * The score of the Prelude in C major, BWV 846, of J. S. Bach — the same file
 * in every demo of the topic \`music\`. Generated by tools/mkmusic.mjs of the
 * tutorial: change the tool, not this file.
 *
 * \`notes\` are the events \`[step, length, note, voice]\`, in the order they
 * start and never two at one step: a step is a sixteenth (16 to a bar), a
 * note a MIDI number (60 is C4, 69 is A4 = 440 Hz), a voice 0 for the bass,
 * 1 for the second note held under the figure, 2 for the figure. The tempo is
 * given in frames, as the machines count time: \`framesPerStep\` frames of
 * \`frameRate\` a second to a step.
 */
export const MusicData = {

  title: 'PRELUDE IN C MAJOR',
  composer: 'J. S. BACH',
  catalogue: 'BWV 846',

  frameRate: ${FRAME_RATE},
  framesPerStep: ${FRAMES_PER_STEP},
  stepsPerBar: ${STEPS_PER_BAR},
  /** all the steps of the piece, the held last chord included */
  steps: ${s.steps},

  /** the notes of every bar, to show: bottom first */
  bars: [
${s.bars.map((bar) => "    '"+bar+"'").join(',\n')}
  ],

  notes: [
${rows.join(',\n')}
  ],

  /**
   * The frequency of a note in equal temperament.
   * @param {number} note - The MIDI number.
   * @returns {number} Hz.
   */
  hz(note) {
    return 440*Math.pow(2, (note-69)/12);
  },

  /** @returns {number} Seconds a step takes. */
  stepSeconds() {
    return MusicData.framesPerStep/MusicData.frameRate;
  },

  /** @returns {number} Seconds the whole piece takes. */
  seconds() {
    return MusicData.steps*MusicData.stepSeconds();
  },

  /** @returns {number} Frames the whole piece takes. */
  frames() {
    return MusicData.steps*MusicData.framesPerStep;
  },

  /**
   * The step playing a time after the start.
   * @param {number} ms - Milliseconds since the first note.
   * @returns {number} The step, from 0; \`steps\` and more when the piece is over.
   */
  stepAt(ms) {
    return Math.floor(ms/1000/MusicData.stepSeconds());
  },

  /**
   * The notes of a bar in the spelling of the trackers — sharps only — for a
   * font without small letters, where a flat cannot be written.
   * @param {string} bar - An entry of \`bars\`.
   * @returns {string} The same notes: Bb as A#, Ab as G#, Eb as D#.
   */
  sharps(bar) {
    return bar.replace(/Bb/g, 'A#').replace(/Ab/g, 'G#').replace(/Eb/g, 'D#');
  },

  /**
   * The bar a step is in.
   * @param {number} step - The step, from 0.
   * @returns {number} The bar, from 0, the last one for every step past it.
   */
  barOf(step) {
    return Math.max(0, Math.min(MusicData.bars.length-1, Math.floor(step/MusicData.stepsPerBar)));
  }

};
`;

const wanted = process.argv.slice(2);
(wanted.length ? wanted : PLATFORMS).forEach((platform) => {
  const dir = path.join(ROOT, 'demos', 'music', platform, 'app');
  if (!existsSync(dir)) {
    throw new Error('no such demo: '+dir);
  }
  writeFileSync(path.join(dir, 'musicData.js'), text);
  console.log('demos/music/'+platform+'/app/musicData.js');
});
console.log(s.notes.length+' notes, '+s.bars.length+' bars, '+s.steps+' steps, '
  +(s.steps*FRAMES_PER_STEP/FRAME_RATE)+' s');
