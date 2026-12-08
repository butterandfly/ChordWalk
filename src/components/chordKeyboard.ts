import type { ChordKeyboardDiagram } from '../types/curriculum';

const NOTE_PITCH_CLASSES: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  'E#': 5,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

const WHITE_KEY_PCS_WINDOW_A = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16]; // C..E
const WHITE_KEY_PCS_WINDOW_B = [7, 9, 11, 12, 14, 16, 17, 19, 21, 23]; // G..B

const BLACK_KEY_OFFSETS = new Map<number, number>([
  [1, 1],
  [3, 3],
  [6, 6],
  [8, 8],
  [10, 10],
  [13, 13],
  [15, 15],
  [18, 18],
  [20, 20],
  [22, 22],
]);

function normalizeNoteName(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const letter = trimmed[0].toUpperCase();
  const accidental = trimmed
    .slice(1)
    .replace(/♯/g, '#')
    .replace(/♭/g, 'b')
    .replace(/[^#b]/g, '');
  return `${letter}${accidental}`;
}

function parsePitchClass(raw: string): number {
  const normalized = normalizeNoteName(raw);
  const pc = NOTE_PITCH_CLASSES[normalized];
  if (pc === undefined) {
    throw new Error(`Unsupported note name in chordKeyboard: "${raw}"`);
  }
  return pc;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function computeAscendingSemitones(notes: string[]): number[] {
  const result: number[] = [];
  for (const raw of notes) {
    let semi = parsePitchClass(raw);
    if (result.length > 0) {
      const prev = result[result.length - 1];
      while (semi <= prev) {
        semi += 12;
      }
    }
    result.push(semi);
  }
  return result;
}

function renderSingleKeyboardSvg(diagram: ChordKeyboardDiagram): string {
  const semitones = computeAscendingSemitones(diagram.notes);
  const maxSemi = semitones.length > 0 ? Math.max(...semitones) : 0;
  const useWindowB = maxSemi > 16;
  const whiteSemis = useWindowB ? WHITE_KEY_PCS_WINDOW_B : WHITE_KEY_PCS_WINDOW_A;

  const rootSemi =
    diagram.root !== undefined
      ? semitones[diagram.notes.findIndex((n) => normalizeNoteName(n) === normalizeNoteName(diagram.root!))] ??
        semitones[0]
      : semitones[0];

  const highlighted = new Map<number, { isRoot: boolean; label: string }>();
  semitones.forEach((semi, idx) => {
    highlighted.set(semi, {
      isRoot: semi === rootSemi,
      label: diagram.notes[idx].trim(),
    });
  });

  const whiteW = 22;
  const whiteH = 80;
  const blackW = 14;
  const blackH = 48;

  const whiteKeysSvg: string[] = [];
  const blackKeysSvg: string[] = [];

  whiteSemis.forEach((semi, idx) => {
    const x = idx * whiteW;
    const hit = highlighted.get(semi);
    const fill = hit ? (hit.isRoot ? '#0284c7' : '#38bdf8') : '#f4f6fb';
    const stroke = hit ? '#0369a1' : '#94a3b8';

    whiteKeysSvg.push(
      `<rect x="${x}" y="1" width="${whiteW}" height="${whiteH}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1" />`
    );

    if (hit) {
      whiteKeysSvg.push(
        `<circle cx="${x + whiteW / 2}" cy="64" r="4.5" fill="#ffffff" opacity="0.96" />`
      );
    }

    // Check if there is a black key immediately to the right of this white key (semi + 1)
    if (idx < whiteSemis.length - 1 && BLACK_KEY_OFFSETS.has(semi + 1)) {
      const bSemi = semi + 1;
      const bx = x + whiteW - blackW / 2;
      const bHit = highlighted.get(bSemi);
      const bFill = bHit ? (bHit.isRoot ? '#0284c7' : '#38bdf8') : '#181c28';
      const bStroke = bHit ? '#bae6fd' : '#0f131d';

      blackKeysSvg.push(
        `<rect x="${bx}" y="1" width="${blackW}" height="${blackH}" rx="2" fill="${bFill}" stroke="${bStroke}" stroke-width="${bHit ? '1.5' : '1'}" />`
      );

      if (bHit) {
        blackKeysSvg.push(
          `<circle cx="${bx + blackW / 2}" cy="36" r="3.6" fill="#ffffff" opacity="0.96" />`
        );
      }
    }
  });

  const aria = escapeHtml(`${diagram.label}: ${diagram.notes.join(' ')}`);
  return `<svg class="chord-keyboard-svg" viewBox="0 0 220 82" role="img" aria-label="${aria}">${whiteKeysSvg.join('')}${blackKeysSvg.join('')}</svg>`;
}

export function renderChordKeyboardGrid(diagrams: ChordKeyboardDiagram[]): string {
  if (diagrams.length === 0) return '';
  const cards = diagrams
    .map((diagram) => {
      const badgeHtml = diagram.badge
        ? `<span class="chord-keyboard-badge">${escapeHtml(diagram.badge)}</span>`
        : '';
      return `
        <div class="chord-keyboard-card">
          <div class="chord-keyboard-head">
            <strong class="chord-keyboard-label">${escapeHtml(diagram.label)}</strong>
            ${badgeHtml}
          </div>
          ${renderSingleKeyboardSvg(diagram)}
        </div>
      `;
    })
    .join('');

  return `<div class="chord-keyboard-grid">${cards}</div>`;
}
