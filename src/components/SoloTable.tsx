import type { GeneratedBar } from "../music/types";
import { ROLE_LABEL } from "../music/theory";

interface Props {
  solo: GeneratedBar[];
  activeBar: number;
  activeNote: number;
}

export default function SoloTable({ solo, activeBar, activeNote }: Props) {
  if (solo.length === 0) {
    return (
      <div className="rounded-xl bg-slate-800 p-8 text-center text-slate-400">
        点击「生成 Solo」开始练习
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 概览：每小节一列 */}
      <div className="grid grid-cols-4 gap-2">
        {solo.map((bar, bi) => (
          <div
            key={bi}
            className={`rounded-lg p-3 ${
              activeBar === bi ? "bg-amber-500/15" : "bg-slate-800"
            }`}
          >
            <div className="mb-2 text-center text-sm font-semibold text-amber-400">
              {bar.chord.name}
            </div>
            <div className="flex flex-wrap justify-center gap-1">
              {bar.notes.map((n, ni) => {
                const active = activeBar === bi && activeNote === ni;
                return (
                  <span
                    key={ni}
                    className={`rounded px-1.5 py-0.5 text-sm font-mono transition ${
                      active
                        ? "bg-amber-400 text-slate-900"
                        : n.isChordTone
                          ? "bg-slate-700 text-emerald-300"
                          : "bg-slate-700/50 text-slate-400"
                    }`}
                  >
                    {n.note}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 明细表 */}
      <div className="overflow-x-auto rounded-xl bg-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-700 text-slate-400">
            <tr>
              <th className="px-3 py-2">小节</th>
              <th className="px-3 py-2">和弦</th>
              <th className="px-3 py-2">音名</th>
              <th className="px-3 py-2">级数</th>
              <th className="px-3 py-2">和弦音</th>
              <th className="px-3 py-2">说明</th>
              <th className="px-3 py-2">弦/品</th>
            </tr>
          </thead>
          <tbody>
            {solo.flatMap((bar, bi) =>
              bar.notes.map((n, ni) => {
                const active = activeBar === bi && activeNote === ni;
                return (
                  <tr
                    key={`${bi}-${ni}`}
                    className={`border-b border-slate-700/50 ${
                      active ? "bg-amber-500/20" : ""
                    }`}
                  >
                    <td className="px-3 py-1.5 text-slate-400">{bi + 1}</td>
                    <td className="px-3 py-1.5 font-semibold text-amber-400">
                      {n.chord}
                    </td>
                    <td className="px-3 py-1.5 font-mono text-slate-100">
                      {n.note}
                    </td>
                    <td className="px-3 py-1.5 text-slate-300">{n.degree}</td>
                    <td className="px-3 py-1.5">
                      {n.isChordTone ? (
                        <span className="text-emerald-400">是</span>
                      ) : (
                        <span className="text-slate-500">否</span>
                      )}
                    </td>
                    <td className="px-3 py-1.5 text-slate-300">
                      {ROLE_LABEL[n.role]}
                    </td>
                    <td className="px-3 py-1.5 font-mono text-slate-400">
                      {n.string}弦 {n.fret}品
                    </td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
