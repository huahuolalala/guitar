import { useEffect, useMemo, useRef, useState } from "react";
import type { Difficulty, GeneratedBar, ScaleType } from "./music/types";
import { PROGRESSION_1645 } from "./music/theory";
import { generateSolo } from "./music/generator";
import { SoloPlayer } from "./audio/player";
import ControlPanel from "./components/ControlPanel";
import ChordTimeline from "./components/ChordTimeline";
import SoloTable from "./components/SoloTable";
import TabStaff from "./components/TabStaff";
import Fretboard from "./components/Fretboard";
import ExplanationPanel from "./components/ExplanationPanel";

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [scaleType, setScaleType] = useState<ScaleType>("major");
  const [bpm, setBpm] = useState(90);
  const [solo, setSolo] = useState<GeneratedBar[]>(() =>
    generateSolo("beginner", "major"),
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBar, setActiveBar] = useState(-1);
  const [activeNote, setActiveNote] = useState(-1);

  const playerRef = useRef<SoloPlayer | null>(null);

  // 在 effect 内创建/销毁 player，避免 StrictMode 下「创建-清理」后实例已被 dispose 仍被引用导致没声音
  useEffect(() => {
    const player = new SoloPlayer();
    player.setCallbacks(
      (pos) => {
        setActiveBar(pos.barIndex);
        setActiveNote(pos.noteIndex);
      },
      () => setIsPlaying(false),
    );
    playerRef.current = player;
    return () => {
      player.dispose();
      playerRef.current = null;
    };
  }, []);

  const handleGenerate = () => {
    handleStop();
    setSolo(generateSolo(difficulty, scaleType));
  };

  const handlePlay = async () => {
    if (solo.length === 0 || !playerRef.current) return;
    setIsPlaying(true);
    await playerRef.current.play(solo, bpm);
  };

  const handleStop = () => {
    playerRef.current?.stop();
    setIsPlaying(false);
    setActiveBar(-1);
    setActiveNote(-1);
  };

  const progression = useMemo(() => PROGRESSION_1645, []);

  return (
    <div className="min-h-full text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-slate-100">
            🎸 电吉他即兴 Solo 练习器
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            C 调 · 1645 进行（C - Am - F - G）· la 指型 — 自动生成符合和弦音规则的
            4 小节 Solo
          </p>
        </header>

        <div className="space-y-6">
          <ControlPanel
            difficulty={difficulty}
            scaleType={scaleType}
            bpm={bpm}
            isPlaying={isPlaying}
            onDifficultyChange={setDifficulty}
            onScaleTypeChange={setScaleType}
            onBpmChange={setBpm}
            onGenerate={handleGenerate}
            onPlay={handlePlay}
            onStop={handleStop}
          />

          <section>
            <h2 className="mb-2 text-sm font-semibold text-slate-300">
              和弦时间轴
            </h2>
            <ChordTimeline progression={progression} activeBar={activeBar} />
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold text-slate-300">
              Solo 展示
            </h2>
            <SoloTable
              solo={solo}
              activeBar={activeBar}
              activeNote={activeNote}
            />
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold text-slate-300">六线谱</h2>
            <TabStaff solo={solo} activeBar={activeBar} activeNote={activeNote} />
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold text-slate-300">
              指板位置
            </h2>
            <Fretboard
              solo={solo}
              scaleType={scaleType}
              activeBar={activeBar}
              activeNote={activeNote}
            />
          </section>

          <ExplanationPanel solo={solo} activeBar={activeBar} />
        </div>
      </div>
    </div>
  );
}
