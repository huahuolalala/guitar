import * as Tone from "tone";
import type { GeneratedBar } from "../music/types";

export interface PlaybackPosition {
  /** 当前小节索引 0-3，-1 表示未播放 */
  barIndex: number;
  /** 当前音在小节内的索引，-1 表示未播放 */
  noteIndex: number;
}

type PositionCallback = (pos: PlaybackPosition) => void;
type EndCallback = () => void;

/**
 * Solo 播放器：基于 Tone.js。
 * - playPolySynth 弹奏旋律音
 * - 通过 Tone.Draw 在每个音触发时回调 UI，做高亮
 */
export class SoloPlayer {
  private synth: Tone.PolySynth;
  private onPosition: PositionCallback | null = null;
  private onEnd: EndCallback | null = null;
  private scheduledIds: number[] = [];

  constructor() {
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 0.6 },
    }).toDestination();
    this.synth.volume.value = -6;
  }

  setCallbacks(onPosition: PositionCallback, onEnd: EndCallback) {
    this.onPosition = onPosition;
    this.onEnd = onEnd;
  }

  /** 开始播放整段 Solo */
  async play(bars: GeneratedBar[], bpm: number) {
    await Tone.start();
    this.stop();

    const transport = Tone.getTransport();
    transport.bpm.value = bpm;

    const secondsPerBeat = 60 / bpm;
    let time = 0; // 相对 Transport 起点的秒数

    bars.forEach((bar, barIndex) => {
      bar.notes.forEach((note, noteIndex) => {
        const dur = note.beats * secondsPerBeat;
        const noteName = `${note.note}${note.octave}`;
        const at = time;

        const id = transport.schedule((t) => {
          // 发声：留一点间隙，避免音头黏连
          this.synth.triggerAttackRelease(noteName, dur * 0.9, t);
          // UI 高亮（在绘制帧回调，避免阻塞音频线程）
          Tone.getDraw().schedule(() => {
            this.onPosition?.({ barIndex, noteIndex });
          }, t);
        }, at);
        this.scheduledIds.push(id);

        time += dur;
      });
    });

    // 结尾回调
    const endId = transport.schedule((t) => {
      Tone.getDraw().schedule(() => {
        this.onEnd?.();
        this.onPosition?.({ barIndex: -1, noteIndex: -1 });
      }, t);
    }, time + 0.05);
    this.scheduledIds.push(endId);

    transport.start();
  }

  /** 停止并清空调度 */
  stop() {
    const transport = Tone.getTransport();
    transport.stop();
    transport.cancel(0);
    this.scheduledIds = [];
    this.synth.releaseAll();
    this.onPosition?.({ barIndex: -1, noteIndex: -1 });
  }

  dispose() {
    this.stop();
    this.synth.dispose();
  }
}
