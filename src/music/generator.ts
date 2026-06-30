import type {
  Chord,
  Difficulty,
  GeneratedBar,
  GeneratedNote,
  NoteRole,
  ScaleType,
} from "./types";
import {
  DEGREE_OF,
  PROGRESSION_1645,
  ROLE_LABEL,
  chordToneRole,
  isChordTone,
  scaleNotes,
} from "./theory";
import { pickPosition } from "./fretboard";
import type { FretPosition } from "./types";

function randItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function indexIn(scale: readonly string[], note: string): number {
  return scale.indexOf(note);
}

/** 两个音之间的有向单步（基于当前音阶，处理首尾环绕） */
function signedScaleStep(scale: readonly string[], a: string, b: string): number {
  const n = scale.length;
  let d = indexIn(scale, b) - indexIn(scale, a);
  if (d === n - 1) d = -1;
  if (d === -(n - 1)) d = 1;
  return Math.sign(d);
}

/** 音阶步数距离（基于当前音阶，环绕处理） */
function scaleDist(scale: readonly string[], a: string, b: string): number {
  const n = scale.length;
  const raw = Math.abs(indexIn(scale, a) - indexIn(scale, b));
  return Math.min(raw, n - raw);
}

/** 当前和弦在该音阶下的可用和弦音（和弦音 ∩ 音阶） */
function availableChordTones(chord: Chord, scale: readonly string[]): string[] {
  const tones = chord.notes.filter((n) => scale.includes(n));
  // 兜底：万一为空（理论上 1645 不会发生），退回全部和弦音
  return tones.length > 0 ? tones : chord.notes;
}

/**
 * 在可用和弦音中挑选与参考音较近的一个，避免大跳；
 * 尽量不与参考音相同，并在最近的两档候选中随机选，增加旋律变化。
 */
function nearestChordTone(
  chord: Chord,
  scale: readonly string[],
  ref: string | null,
): string {
  const tones = availableChordTones(chord, scale);
  if (!ref) return randItem(tones);
  const pool = tones.filter((n) => n !== ref);
  const candidates = pool.length > 0 ? pool : tones;
  const sorted = [...candidates].sort(
    (a, b) => scaleDist(scale, a, ref) - scaleDist(scale, b, ref),
  );
  const near = sorted.slice(0, Math.min(2, sorted.length));
  return randItem(near);
}

/** 取 prev 的一个音阶相邻音（基于当前音阶），优先非和弦音作为经过/邻音 */
function stepwiseNonChordTone(
  prev: string,
  chord: Chord,
  scale: readonly string[],
): string {
  const n = scale.length;
  const idx = indexIn(scale, prev);
  const up = scale[(idx + 1) % n];
  const down = scale[(idx + n - 1) % n];
  const options = [up, down].filter((note) => !isChordTone(note, chord));
  if (options.length > 0) return randItem(options);
  // 相邻音都是和弦音时，退而取相邻音（仍是单步，不会大跳）
  return randItem([up, down]);
}

/** 每种难度的音符数量与时值（拍）模板，单小节合计 4 拍 */
function rhythmFor(difficulty: Difficulty): number[] {
  switch (difficulty) {
    case "beginner":
      return [1, 1, 1, 1];
    case "easy": {
      const patterns = [
        [1, 1, 1, 1],
        [1, 0.5, 0.5, 1, 1],
        [1, 0.5, 0.5, 1, 0.5, 0.5],
      ];
      return randItem(patterns);
    }
    case "advanced": {
      const patterns = [
        [1, 0.5, 0.5, 1, 0.5, 0.5],
        [0.5, 0.5, 1, 0.5, 0.5, 1],
        [1, 0.5, 0.5, 1, 1],
      ];
      return randItem(patterns);
    }
  }
}

/** 中间音是和弦音的概率 */
function chordToneRatio(difficulty: Difficulty): number {
  switch (difficulty) {
    case "beginner":
      return 0.7;
    case "easy":
      return 0.5;
    case "advanced":
      return 0.55;
  }
}

function durationLabel(beats: number): GeneratedNote["duration"] {
  if (beats >= 2) return "1/2";
  if (beats >= 1) return "1/4";
  return "1/8";
}

/** 生成单小节的音名序列：首尾为可用和弦音，中间按比例混入经过/邻音 */
function generateNoteNames(
  chord: Chord,
  scale: readonly string[],
  count: number,
  ratio: number,
): string[] {
  const names: string[] = [];
  names.push(nearestChordTone(chord, scale, null)); // 首音：和弦音
  for (let i = 1; i < count - 1; i++) {
    const prev = names[i - 1];
    if (Math.random() < ratio) {
      names.push(nearestChordTone(chord, scale, prev));
    } else {
      names.push(stepwiseNonChordTone(prev, chord, scale));
    }
  }
  // 尾音：和弦音（尽量靠近前一个音，避免大跳）
  names.push(nearestChordTone(chord, scale, names[names.length - 1]));
  return names;
}

/** 判断非和弦音的角色：同向单步为经过音，否则为邻音 */
function nonChordRole(
  scale: readonly string[],
  prev: string,
  cur: string,
  next: string,
): NoteRole {
  const dirIn = signedScaleStep(scale, prev, cur);
  const dirOut = signedScaleStep(scale, cur, next);
  if (dirIn !== 0 && dirIn === dirOut) return "passing";
  return "neighbor";
}

/** 生成单小节解释（对齐 PRD 6.5 示例风格） */
function buildExplanation(chord: Chord, notes: GeneratedNote[]): string {
  const chordToneList = chord.notes.join("、");
  const nonChord = notes.filter((n) => !n.isChordTone);
  let text = `第 ${chord.degree} 级 ${chord.name} 和弦：${chordToneList} 是和弦音。`;
  if (nonChord.length === 0) {
    text += `本小节全部使用和弦音，听起来非常稳定。`;
  } else {
    const parts = nonChord.map((n) => `${n.note}（${ROLE_LABEL[n.role]}）`);
    text += `其中 ${parts.join("、")} 用来连接和弦音，让旋律更流畅。`;
  }
  text += `首尾音都落在和弦音上，与当前和弦贴合。`;
  return text;
}

/** 生成单小节 */
function generateBar(
  chord: Chord,
  difficulty: Difficulty,
  scale: readonly string[],
): GeneratedBar {
  const rhythm = rhythmFor(difficulty);
  const count = rhythm.length;
  const names = generateNoteNames(chord, scale, count, chordToneRatio(difficulty));

  let prevPos: FretPosition | null = null;
  const notes: GeneratedNote[] = names.map((note, i) => {
    const pos = pickPosition(note, prevPos);
    prevPos = pos;

    const chordTone = isChordTone(note, chord);
    let role: NoteRole;
    if (chordTone) {
      role = chordToneRole(note, chord) ?? "root";
    } else {
      const prev = names[i - 1] ?? note;
      const next = names[i + 1] ?? note;
      role = nonChordRole(scale, prev, note, next);
    }

    const beats = rhythm[i];
    return {
      note,
      degree: DEGREE_OF[note],
      chord: chord.name,
      isChordTone: chordTone,
      role,
      duration: durationLabel(beats),
      string: pos.string,
      fret: pos.fret,
      octave: pos.octave,
      beats,
    };
  });

  return { chord, notes, explanation: buildExplanation(chord, notes) };
}

/** 生成完整的 4 小节 Solo（1645 进行） */
export function generateSolo(
  difficulty: Difficulty,
  scaleType: ScaleType = "major",
  progression: Chord[] = PROGRESSION_1645,
): GeneratedBar[] {
  const scale = scaleNotes(scaleType);
  return progression.map((chord) => generateBar(chord, difficulty, scale));
}
