// 全局类型定义（对齐 PRD 第 9 节，并补充播放/指板所需字段）

export type Difficulty = "beginner" | "easy" | "advanced";

/** 音阶类型：七声（C 大调）/ 五声（C 大调五声，去 4、7 级） */
export type ScaleType = "major" | "pentatonic";

/** 旋律走向（八度/音区规划），对齐编曲思路 */
export type Contour =
  | "lowToHigh" // 低起高收
  | "highToLow" // 高起低收
  | "midStable" // 中音区稳定
  | "callResponse" // 问答句
  | "ascending"; // 逐渐爬升

export type NoteRole = "root" | "third" | "fifth" | "passing" | "neighbor";

export type Duration = "1/4" | "1/8" | "1/2";

/** 一个和弦 */
export interface Chord {
  /** 和弦名，如 "C" / "Am" */
  name: string;
  /** 级数，如 "1" / "6" */
  degree: string;
  /** 和弦音，如 ["C","E","G"] */
  notes: string[];
}

/** 指板上的一个具体位置（la 指型范围内） */
export interface FretPosition {
  /** 弦号 1-6，6 为最粗弦 */
  string: number;
  /** 品位 */
  fret: number;
  /** 音名，如 "C" */
  note: string;
  /** 八度，用于发声，如 4 → "C4" */
  octave: number;
}

/** 生成的单个音 */
export interface GeneratedNote {
  note: string;
  /** 在 C 大调中的级数 1-7 */
  degree: string;
  /** 所属和弦名 */
  chord: string;
  isChordTone: boolean;
  role: NoteRole;
  duration: Duration;
  string: number;
  fret: number;
  /** 八度，发声用 */
  octave: number;
  /** 时值（拍数），一小节合计 4 拍 */
  beats: number;
}

/** 一小节 Solo */
export interface GeneratedBar {
  chord: Chord;
  notes: GeneratedNote[];
  /** 该小节的解释说明 */
  explanation: string;
}

export interface AppState {
  key: "C";
  progression: Chord[];
  difficulty: Difficulty;
  scaleType: ScaleType;
  contour: Contour;
  bpm: number;
  selectedPattern: "la";
  generatedSolo: GeneratedBar[];
}
