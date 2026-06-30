import type { Contour, Difficulty, ScaleType } from "../music/types";
import { CONTOURS } from "../music/generator";
import { TIMBRES, type Timbre } from "../audio/instruments";

interface Props {
  difficulty: Difficulty;
  scaleType: ScaleType;
  contour: Contour;
  timbre: Timbre;
  accompaniment: boolean;
  bpm: number;
  isPlaying: boolean;
  loading: boolean;
  onDifficultyChange: (d: Difficulty) => void;
  onScaleTypeChange: (s: ScaleType) => void;
  onContourChange: (c: Contour) => void;
  onTimbreChange: (t: Timbre) => void;
  onAccompanimentChange: (on: boolean) => void;
  onBpmChange: (bpm: number) => void;
  onGenerate: () => void;
  onPlay: () => void;
  onStop: () => void;
}

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "beginner", label: "入门" },
  { value: "easy", label: "简单" },
  { value: "advanced", label: "进阶" },
];

const SCALES: { value: ScaleType; label: string }[] = [
  { value: "major", label: "七声" },
  { value: "pentatonic", label: "五声" },
];

export default function ControlPanel({
  difficulty,
  scaleType,
  contour,
  timbre,
  accompaniment,
  bpm,
  isPlaying,
  loading,
  onDifficultyChange,
  onScaleTypeChange,
  onContourChange,
  onTimbreChange,
  onAccompanimentChange,
  onBpmChange,
  onGenerate,
  onPlay,
  onStop,
}: Props) {
  return (
    <div className="rounded-xl bg-slate-800 p-5 shadow-lg">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {/* 固定信息 */}
        <Field label="调性">
          <Pill>C</Pill>
        </Field>
        <Field label="和弦进行">
          <Pill>1645</Pill>
        </Field>
        <Field label="指型">
          <Pill>la 指型</Pill>
        </Field>

        {/* 难度 */}
        <Field label="难度">
          <div className="flex gap-1">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.value}
                onClick={() => onDifficultyChange(d.value)}
                className={`flex-1 rounded-md px-2 py-1.5 text-sm font-medium transition ${
                  difficulty === d.value
                    ? "bg-amber-500 text-slate-900"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </Field>

        {/* 音阶 */}
        <Field label="音阶">
          <div className="flex gap-1">
            {SCALES.map((s) => (
              <button
                key={s.value}
                onClick={() => onScaleTypeChange(s.value)}
                className={`flex-1 rounded-md px-2 py-1.5 text-sm font-medium transition ${
                  scaleType === s.value
                    ? "bg-amber-500 text-slate-900"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </Field>
      </div>

      {/* 音色 */}
      <div className="mt-4">
        <div className="mb-1 text-sm text-slate-400">音色</div>
        <div className="flex flex-wrap gap-1">
          {TIMBRES.map((t) => (
            <button
              key={t.value}
              onClick={() => onTimbreChange(t.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                timbre === t.value
                  ? "bg-amber-500 text-slate-900"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 旋律走向 */}
      <div className="mt-4">
        <div className="mb-1 text-sm text-slate-400">
          旋律走向（八度规划）
        </div>
        <div className="flex flex-wrap gap-1">
          {CONTOURS.map((c) => (
            <button
              key={c.value}
              onClick={() => onContourChange(c.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                contour === c.value
                  ? "bg-amber-500 text-slate-900"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* BPM */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-sm text-slate-400">BPM（速度）</span>
          <span className="font-mono text-amber-400">{bpm}</span>
        </div>
        <input
          type="range"
          min={60}
          max={140}
          step={1}
          value={bpm}
          onChange={(e) => onBpmChange(Number(e.target.value))}
          className="w-full accent-amber-500"
        />
      </div>

      {/* 伴奏开关 */}
      <label className="mt-4 flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          checked={accompaniment}
          onChange={(e) => onAccompanimentChange(e.target.checked)}
          className="h-4 w-4 accent-amber-500"
        />
        <span className="text-sm text-slate-300">和弦伴奏垫底</span>
      </label>

      {/* 按钮 */}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          onClick={onGenerate}
          className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-900 transition hover:bg-amber-400"
        >
          生成 Solo
        </button>
        <button
          onClick={onGenerate}
          className="rounded-lg bg-slate-700 px-4 py-2 font-semibold text-slate-100 transition hover:bg-slate-600"
        >
          换一句
        </button>
        {isPlaying ? (
          <button
            onClick={onStop}
            className="rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white transition hover:bg-rose-500"
          >
            停止
          </button>
        ) : (
          <button
            onClick={onPlay}
            disabled={loading}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "音色加载中…" : "播放"}
          </button>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1 text-sm text-slate-400">{label}</div>
      {children}
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-block rounded-md bg-slate-700 px-3 py-1.5 text-sm font-semibold text-slate-100">
      {children}
    </div>
  );
}
