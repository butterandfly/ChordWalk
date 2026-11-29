#!/usr/bin/env node
/**
 * Strict validator for all .atex files in src/content/:
 *  1. Zero alphaTab lexer / parser / semantic diagnostics
 *  2. Exact beat duration per bar vs time signature (supports pickup / anacrusis bars)
 *  3. Lyric syllable count vs playable (non-rest, non-tie-destination) beats
 *  4. Out-of-key accidental summary for quick pitch sanity review
 */
import fs from 'node:fs';
import path from 'node:path';
import * as alphaTab from '@coderline/alphatab';

const CONTENT_DIR = path.resolve('src/content');
const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

// Pitch classes (0..11) for major key signatures (-7..+7 flats/sharps)
const MAJOR_SCALE_OFFSETS = [0, 2, 4, 5, 7, 9, 11];
const KS_TO_TONIC = {
  '-7': 11, '-6': 6, '-5': 1, '-4': 8, '-3': 3, '-2': 10, '-1': 5,
  '0': 0,
  '1': 7, '2': 2, '3': 9, '4': 4, '5': 11, '6': 6, '7': 1,
};

function findAtexFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findAtexFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.atex')) out.push(full);
  }
  return out.sort();
}

function getKeyScalePitchClasses(ks) {
  const tonic = KS_TO_TONIC[String(ks)] ?? 0;
  return new Set(MAJOR_SCALE_OFFSETS.map((o) => (tonic + o) % 12));
}

function checkFile(filePath) {
  const rel = path.relative(process.cwd(), filePath);
  const text = fs.readFileSync(filePath, 'utf8');
  const importer = new alphaTab.importer.AlphaTexImporter();
  importer.initFromString(text, new alphaTab.Settings());
  const errors = [];
  const warnings = [];
  let score;
  try {
    score = importer.readScore();
  } catch (err) {
    const allDiags = [
      ...(importer.lexerDiagnostics ?? []),
      ...(importer.parserDiagnostics ?? []),
      ...(importer.semanticDiagnostics ?? []),
    ];
    for (const d of allDiags) {
      errors.push(`line ${d.start?.line ?? '?'}: ${d.message}`);
    }
    if (errors.length === 0) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
    return { rel, bars: 0, tracks: 0, errors, warnings };
  }

  // 1. Diagnostics
  const diags = [
    ...(importer.lexerDiagnostics ?? []),
    ...(importer.parserDiagnostics ?? []),
    ...(importer.semanticDiagnostics ?? []),
  ];
  for (const d of diags) {
    errors.push(`alphaTex diagnostic: ${d.message}`);
  }

  // 2. Bar durations, lyrics, and accidentals
  for (const track of score.tracks) {
    for (let sIdx = 0; sIdx < track.staves.length; sIdx++) {
      const staff = track.staves[sIdx];
      const staffTag = `${track.name}[staff ${sIdx + 1}]`;
      const isPercussion = staff.isPercussion;
      const outOfKeyNotes = [];

      let playedBeatsTotal = 0;
      let lyricBeatsTotal = 0;
      let hasLyrics = false;

      for (let bIdx = 0; bIdx < staff.bars.length; bIdx++) {
        const bar = staff.bars[bIdx];
        const masterBar = score.masterBars[bIdx];
        const expectedTicks = masterBar.calculateDuration();
        const isFirst = bIdx === 0;
        const isLast = bIdx === staff.bars.length - 1;
        const allowedPickup = isFirst && masterBar.isAnacrusis;

        for (let vIdx = 0; vIdx < bar.voices.length; vIdx++) {
          const voice = bar.voices[vIdx];
          if (voice.isEmpty) continue;

          let actualTicks = 0;
          for (const beat of voice.beats) {
            actualTicks += beat.playbackDuration;

            if (beat.lyrics && beat.lyrics.some((l) => l && l.trim().length > 0)) {
              hasLyrics = true;
              lyricBeatsTotal++;
            }

            if (!beat.isRest) {
              const allTiedDest = beat.notes.length > 0 && beat.notes.every((n) => n.isTieDestination);
              if (!allTiedDest) {
                playedBeatsTotal++;
              }
            }

            if (!isPercussion && !beat.isRest) {
              const scaleSet = getKeyScalePitchClasses(masterBar.keySignature);
              for (const note of beat.notes) {
                const midi = note.realValue;
                const pc = ((midi % 12) + 12) % 12;
                if (!scaleSet.has(pc)) {
                  const oct = Math.floor(midi / 12) - 1;
                  outOfKeyNotes.push(`bar ${bIdx + 1}: ${NOTE_NAMES[pc]}${oct}`);
                }
              }
            }
          }

          if (actualTicks !== expectedTicks) {
            // Allow pickup bar (bar 1) + complementary final bar if total equals full bar
            if (isFirst && actualTicks < expectedTicks && allowedPickup) {
              // Explicitly marked anacrusis -> OK
            } else if (isFirst && actualTicks < expectedTicks) {
              const lastBar = staff.bars[staff.bars.length - 1];
              const lastTicks = lastBar.voices[0]?.beats.reduce((a, b) => a + b.playbackDuration, 0) ?? 0;
              if (actualTicks + lastTicks === expectedTicks) {
                // Classic pickup + final bar complement
              } else {
                warnings.push(
                  `${staffTag} bar 1: ${actualTicks}/${expectedTicks} ticks (possible pickup bar; add \\ac if intentional)`
                );
              }
            } else if (isLast && actualTicks < expectedTicks) {
              const firstTicks = staff.bars[0].voices[0]?.beats.reduce((a, b) => a + b.playbackDuration, 0) ?? 0;
              if (firstTicks + actualTicks === expectedTicks) {
                // Complementary final bar -> OK
              } else {
                errors.push(`${staffTag} bar ${bIdx + 1}: duration mismatch (${actualTicks} vs ${expectedTicks} ticks)`);
              }
            } else {
              errors.push(`${staffTag} bar ${bIdx + 1}: duration mismatch (${actualTicks} vs ${expectedTicks} ticks)`);
            }
          }
        }
      }

      if (hasLyrics && lyricBeatsTotal !== playedBeatsTotal) {
        warnings.push(
          `${staffTag} lyrics count (${lyricBeatsTotal}) != playable beats (${playedBeatsTotal})`
        );
      }

      if (outOfKeyNotes.length > 0) {
        warnings.push(`${staffTag} out-of-key notes (${outOfKeyNotes.length}): ${outOfKeyNotes.slice(0, 8).join(', ')}`);
      }
    }
  }

  return { rel, bars: score.masterBars.length, tracks: score.tracks.length, errors, warnings };
}

const files = findAtexFiles(CONTENT_DIR);
let failed = 0;

for (const f of files) {
  const res = checkFile(f);
  const status = res.errors.length === 0 ? 'PASS' : 'FAIL';
  console.log(`[${status}] ${res.rel} (${res.bars} bars, ${res.tracks} tracks)`);
  for (const e of res.errors) console.error(`  ERROR: ${e}`);
  for (const w of res.warnings) console.warn(`  NOTE:  ${w}`);
  if (res.errors.length > 0) failed++;
}

if (failed > 0) {
  console.error(`\nVerification failed for ${failed} file(s).`);
  process.exit(1);
}
console.log(`\nAll ${files.length} .atex file(s) passed strict verification.`);
