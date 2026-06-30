import type { FretPosition } from "./types";

/**
 * C 调 la 指型区域（5 品附近），对齐 PRD 6.4。
 * string: 1-6，6 为最粗弦；octave 用于发声（标准调弦实测）。
 *
 * 6弦：5品 A2 / 7品 B2 / 8品 C3
 * 5弦：5品 D3 / 7品 E3 / 8品 F3
 * 4弦：5品 G3 / 7品 A3
 * 3弦：4品 B3 / 5品 C4 / 7品 D4
 * 2弦：5品 E4 / 6品 F4 / 8品 G4
 * 1弦：5品 A4 / 7品 B4 / 8品 C5
 */
export const LA_PATTERN: FretPosition[] = [
  { string: 6, fret: 5, note: "A", octave: 2 },
  { string: 6, fret: 7, note: "B", octave: 2 },
  { string: 6, fret: 8, note: "C", octave: 3 },

  { string: 5, fret: 5, note: "D", octave: 3 },
  { string: 5, fret: 7, note: "E", octave: 3 },
  { string: 5, fret: 8, note: "F", octave: 3 },

  { string: 4, fret: 5, note: "G", octave: 3 },
  { string: 4, fret: 7, note: "A", octave: 3 },

  { string: 3, fret: 4, note: "B", octave: 3 },
  { string: 3, fret: 5, note: "C", octave: 4 },
  { string: 3, fret: 7, note: "D", octave: 4 },

  { string: 2, fret: 5, note: "E", octave: 4 },
  { string: 2, fret: 6, note: "F", octave: 4 },
  { string: 2, fret: 8, note: "G", octave: 4 },

  { string: 1, fret: 5, note: "A", octave: 4 },
  { string: 1, fret: 7, note: "B", octave: 4 },
  { string: 1, fret: 8, note: "C", octave: 5 },
];

/** 指板展示用的品位范围 */
export const FRET_MIN = 4;
export const FRET_MAX = 8;
export const STRINGS = [1, 2, 3, 4, 5, 6];

/** 音名 → 在 la 指型中的所有位置 */
export function positionsOf(note: string): FretPosition[] {
  return LA_PATTERN.filter((p) => p.note === note);
}

/** 该位置的绝对音高序号（用于比较远近，避免大跳） */
export function pitchIndex(p: FretPosition): number {
  const order = ["C", "D", "E", "F", "G", "A", "B"];
  return p.octave * 7 + order.indexOf(p.note);
}

/**
 * 为某个音选取最佳指板位置：
 * 在 la 指型范围内，挑选与上一个位置音高最接近的位置（避免大跳）。
 * 若无上一个位置，优先选靠近 5 品中心区域的位置。
 */
export function pickPosition(
  note: string,
  prev: FretPosition | null,
): FretPosition {
  const candidates = positionsOf(note);
  if (candidates.length === 0) {
    // 理论上不会发生（七音都在指型内），兜底返回中心位
    return { string: 3, fret: 5, note, octave: 4 };
  }
  if (!prev) {
    // 优先靠近 5 品中段（3-4 弦），让旋律落在指型中心
    return candidates.reduce((best, c) =>
      Math.abs(c.fret - 6) < Math.abs(best.fret - 6) ? c : best,
    );
  }
  const prevPitch = pitchIndex(prev);
  return candidates.reduce((best, c) =>
    Math.abs(pitchIndex(c) - prevPitch) < Math.abs(pitchIndex(best) - prevPitch)
      ? c
      : best,
  );
}
