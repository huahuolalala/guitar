import type { GeneratedBar } from "../music/types";

interface Props {
  solo: GeneratedBar[];
  activeBar: number;
}

export default function ExplanationPanel({ solo, activeBar }: Props) {
  if (solo.length === 0) return null;

  return (
    <div className="rounded-xl bg-slate-800 p-5">
      <div className="mb-3 text-sm font-semibold text-slate-300">
        为什么这样弹？
      </div>
      <div className="space-y-2">
        {solo.map((bar, i) => (
          <div
            key={i}
            className={`rounded-lg p-3 text-sm leading-relaxed transition ${
              activeBar === i
                ? "bg-amber-500/15 text-slate-100"
                : "text-slate-400"
            }`}
          >
            <span className="font-semibold text-amber-400">
              第 {i + 1} 小节（{bar.chord.name}）：
            </span>
            {bar.explanation}
          </div>
        ))}
      </div>
    </div>
  );
}
