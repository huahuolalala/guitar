import type { GeneratedBar } from "../music/types";

interface Props {
  solo: GeneratedBar[];
  activeBar: number;
  activeNote: number;
}

// TAB 惯例：1 弦在最上方，6 弦在最下方
const TAB_STRINGS = [1, 2, 3, 4, 5, 6];

export default function TabStaff({ solo, activeBar, activeNote }: Props) {
  if (solo.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-xl bg-slate-800 p-5">
      <div className="mb-3 text-sm text-slate-400">六线谱（TAB · 数字为品位）</div>
      <div className="inline-block font-mono text-sm">
        {TAB_STRINGS.map((s) => (
          <div key={s} className="flex items-center">
            {/* 弦名标识 */}
            <span className="mr-2 w-5 text-right text-xs text-slate-500">
              {stringName(s)}
            </span>
            <span className="text-slate-600">|</span>
            {solo.map((bar, bi) => (
              <span key={bi} className="flex items-center">
                {bar.notes.map((n, ni) => {
                  const onThisString = n.string === s;
                  const active = activeBar === bi && activeNote === ni;
                  return (
                    <span
                      key={ni}
                      className={`inline-flex w-7 justify-center ${
                        active
                          ? "rounded bg-amber-400 font-bold text-slate-900"
                          : onThisString
                            ? n.isChordTone
                              ? "text-emerald-300"
                              : "text-slate-300"
                            : "text-slate-600"
                      }`}
                    >
                      {onThisString ? n.fret : "—"}
                    </span>
                  );
                })}
                {/* 小节线 */}
                <span className="px-1 text-slate-600">|</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      {/* 小节标签 */}
      <div className="mt-1 flex font-mono text-xs text-amber-400">
        <span className="mr-2 w-5" />
        <span className="w-2" />
        {solo.map((bar, bi) => (
          <span
            key={bi}
            className="text-center"
            style={{ width: `${bar.notes.length * 28 + 16}px` }}
          >
            {bar.chord.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function stringName(s: number): string {
  // 标准调弦 1-6 弦音名
  return ["", "e", "B", "G", "D", "A", "E"][s];
}
