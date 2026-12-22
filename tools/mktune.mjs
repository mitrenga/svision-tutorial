#!/usr/bin/env node
// The recording the adaptive music demo plays: encodes a sound file (MP3,
// M4A, WAV, FLAC - whatever ffmpeg reads) into Opus, the way the tunes of the
// sandbox players are encoded.
//
//   node tools/mktune.mjs <recording> [--bitrate <kb/s>] [--stereo]
//
// Writes demos/music/adaptive/assets/prelude.opus - 24 kb/s mono unless told
// otherwise; the tags of the recording are left out. Not a build: a
// conversion of a source, as mksprites.mjs is. Needs ffmpeg with libopus.

import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'demos/music/adaptive/assets/prelude.opus');

const args = process.argv.slice(2);
let source = null, bitrate = 24, stereo = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] == '--bitrate') {
    bitrate = Number(args[++i]);
  } else if (args[i] == '--stereo') {
    stereo = true;
  } else {
    source = args[i];
  }
}
if (!source || !(bitrate > 0)) {
  console.error('usage: node tools/mktune.mjs <recording> [--bitrate <kb/s>] [--stereo]');
  process.exit(2);
}

mkdirSync(dirname(out), {recursive: true});
const done = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', source, '-map', '0:a:0', '-map_metadata', '-1',
  ...(stereo ? [] : ['-ac', '1']), '-c:a', 'libopus', '-b:a', bitrate+'k', out]);
if (done.status !== 0) {
  console.error('ffmpeg: '+String(done.stderr || done.error));
  process.exit(1);
}
const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]);
console.log(out+': '+statSync(out).size+' bytes, '+Number(String(probe.stdout)).toFixed(2)+' s, '
  +bitrate+' kb/s '+(stereo ? 'stereo' : 'mono'));
