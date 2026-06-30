import type { Chord } from "../music/types";

interface Props {
  progression: Chord[];
  activeBar: number;
}

export default function ChordTimeline({ progression, activeBar }: Props) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {progression.map((chord, i) => (
        <div
          key={i}
          className={`rounded-lg border-2 py-4 text-center transition ${
            activeBar === i
              ? "border-amber-400 bg-amber-500/20"
              : "border-slate-700 bg-slate-800"
          }`}
        >
          <div className="text-2xl font-bold text-slate-100">{chord.name}</div>
          <div className="mt-1 text-xs text-slate-400">
            {chord.degree} 级 · {chord.notes.join(" ")}
          </div>
        </div>
      ))}
    </div>
  );
}
