import type { Chord, ScaleType } from "./types";

/** C 大调音阶（七声），索引即「级数 - 1」 */
export const C_MAJOR_SCALE = ["C", "D", "E", "F", "G", "A", "B"] as const;

/** C 大调五声音阶：去掉 4 级 F、7 级 B（等价于 A 小调五声，贴合 la 指型 box） */
export const C_PENTATONIC_SCALE = ["C", "D", "E", "G", "A"] as const;

export type ScaleNote = (typeof C_MAJOR_SCALE)[number];

/** 按音阶类型返回可用音集合 */
export function scaleNotes(scaleType: ScaleType): readonly string[] {
  return scaleType === "pentatonic" ? C_PENTATONIC_SCALE : C_MAJOR_SCALE;
}

/** 某音是否属于指定音阶 */
export function inScale(note: string, scaleType: ScaleType): boolean {
  return scaleNotes(scaleType).includes(note);
}

/** 音名 → 级数（"1".."7"），仅限 C 大调七音 */
export const DEGREE_OF: Record<string, string> = {
  C: "1",
  D: "2",
  E: "3",
  F: "4",
  G: "5",
  A: "6",
  B: "7",
};

/** 1645 和弦进行：C - Am - F - G */
export const PROGRESSION_1645: Chord[] = [
  { name: "C", degree: "1", notes: ["C", "E", "G"] },
  { name: "Am", degree: "6", notes: ["A", "C", "E"] },
  { name: "F", degree: "4", notes: ["F", "A", "C"] },
  { name: "G", degree: "5", notes: ["G", "B", "D"] },
];

/** 判断某音在某和弦下是否为和弦音 */
export function isChordTone(note: string, chord: Chord): boolean {
  return chord.notes.includes(note);
}

/**
 * 判断和弦音在和弦中的角色：根音 / 三音 / 五音。
 * chord.notes 约定按 [根, 三, 五] 排列。
 */
export function chordToneRole(
  note: string,
  chord: Chord,
): "root" | "third" | "fifth" | null {
  const idx = chord.notes.indexOf(note);
  if (idx === 0) return "root";
  if (idx === 1) return "third";
  if (idx === 2) return "fifth";
  return null;
}

/** 角色对应的中文说明 */
export const ROLE_LABEL: Record<string, string> = {
  root: "根音",
  third: "三音",
  fifth: "五音",
  passing: "经过音",
  neighbor: "邻音",
};
