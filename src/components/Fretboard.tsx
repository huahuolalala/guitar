import { FRET_MAX, FRET_MIN, LA_PATTERN, STRINGS } from "../music/fretboard";
import { inScale } from "../music/theory";
import type { Chord, GeneratedBar, ScaleType } from "../music/types";

interface Props {
  solo: GeneratedBar[];
  scaleType: ScaleType;
  activeBar: number;
  activeNote: number;
}

const FRETS: number[] = [];
for (let f = FRET_MIN; f <= FRET_MAX; f++) FRETS.push(f);

export default function Fretboard({
  solo,
  scaleType,
  activeBar,
  activeNote,
}: Props) {
  const currentChord: Chord | null =
    activeBar >= 0 && solo[activeBar] ? solo[activeBar].chord : null;
  const playing =
    activeBar >= 0 && activeNote >= 0
      ? solo[activeBar]?.notes[activeNote]
      : null;

  return (
    <div className="rounded-xl bg-slate-800 p-5">
      <div className="mb-3 text-sm text-slate-400">
        C 调 la 指型（{FRET_MIN}-{FRET_MAX} 品）
        {scaleType === "pentatonic" && " · 五声（虚线为已去掉的 F、B）"}
      </div>
      <div className="overflow-x-auto">
        <table className="border-collapse">
          <thead>
            <tr>
              <th className="w-8" />
              {FRETS.map((f) => (
                <th
                  key={f}
                  className="px-2 pb-1 text-center text-xs text-slate-500"
                >
                  {f}品
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STRINGS.map((s) => (
              <tr key={s}>
                <td className="pr-2 text-right text-xs text-slate-500">
                  {s}弦
                </td>
                {FRETS.map((f) => {
                  const pos = LA_PATTERN.find(
                    (p) => p.string === s && p.fret === f,
                  );
                  return (
                    <td
                      key={f}
                      className="border border-slate-700/60 px-1 py-1 text-center"
                      style={{ minWidth: 48, height: 40 }}
                    >
                      {pos && (
                        <Dot
                          note={pos.note}
                          inCurrentScale={inScale(pos.note, scaleType)}
                          isPlaying={
                            !!playing &&
                            playing.string === s &&
                            playing.fret === f
                          }
                          isChordTone={
                            !!currentChord &&
                            currentChord.notes.includes(pos.note)
                          }
                          isRoot={pos.note === "C"}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Legend />
    </div>
  );
}

function Dot({
  note,
  inCurrentScale,
  isPlaying,
  isChordTone,
  isRoot,
}: {
  note: string;
  inCurrentScale: boolean;
  isPlaying: boolean;
  isChordTone: boolean;
  isRoot: boolean;
}) {
  let cls =
    "mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition ";
  if (isPlaying) {
    cls += "bg-amber-400 text-slate-900 ring-2 ring-amber-200 scale-110";
  } else if (!inCurrentScale) {
    // 当前音阶不含此音（如五声去掉的 F、B）：淡化并加虚线框
    cls += "bg-slate-800 text-slate-600 ring-1 ring-dashed ring-slate-600";
  } else if (isChordTone) {
    cls += "bg-emerald-600 text-white";
  } else if (isRoot) {
    cls += "bg-sky-600 text-white";
  } else {
    cls += "bg-slate-600 text-slate-200";
  }
  return (
    <div className={cls}>
      {note}
      {isRoot && inCurrentScale && !isPlaying && !isChordTone && (
        <span className="ml-0.5 text-[10px]">●</span>
      )}
    </div>
  );
}

function Legend() {
  const items = [
    { color: "bg-amber-400", label: "当前播放音" },
    { color: "bg-emerald-600", label: "当前和弦音" },
    { color: "bg-sky-600", label: "1 级 C（根音）" },
    { color: "bg-slate-600", label: "其他音阶音" },
  ];
  return (
    <div className="mt-4 flex flex-wrap gap-4">
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-1.5">
          <span className={`h-3 w-3 rounded-full ${it.color}`} />
          <span className="text-xs text-slate-400">{it.label}</span>
        </div>
      ))}
    </div>
  );
}
