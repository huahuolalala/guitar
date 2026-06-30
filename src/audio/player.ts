import * as Tone from "tone";
import type { GeneratedBar } from "../music/types";
import {
  CHORD_VOICINGS,
  createInstrument,
  createPad,
  type Instrument,
  type Timbre,
} from "./instruments";

export interface PlaybackPosition {
  /** 当前小节索引 0-3，-1 表示未播放 */
  barIndex: number;
  /** 当前音在小节内的索引，-1 表示未播放 */
  noteIndex: number;
}

type PositionCallback = (pos: PlaybackPosition) => void;
type EndCallback = () => void;

/** 0..1 之间的随机偏移 */
function jitter(amount: number): number {
  return (Math.random() * 2 - 1) * amount;
}

/**
 * Solo 播放器：真实吉他采样 + 人性化演奏 + 和弦伴奏。
 */
export class SoloPlayer {
  private instrument: Instrument;
  private timbre: Timbre;
  private pad: { synth: Tone.PolySynth; dispose: () => void };
  private withAccompaniment = true;
  private onPosition: PositionCallback | null = null;
  private onEnd: EndCallback | null = null;
  private scheduledIds: number[] = [];

  constructor(timbre: Timbre = "clean") {
    this.timbre = timbre;
    this.instrument = createInstrument(timbre);
    this.pad = createPad();
  }

  setCallbacks(onPosition: PositionCallback, onEnd: EndCallback) {
    this.onPosition = onPosition;
    this.onEnd = onEnd;
  }

  setAccompaniment(on: boolean) {
    this.withAccompaniment = on;
  }

  /** 切换音色（重建采样器与效果链） */
  setTimbre(timbre: Timbre) {
    if (timbre === this.timbre) return;
    this.stop();
    this.instrument.dispose();
    this.timbre = timbre;
    this.instrument = createInstrument(timbre);
  }

  /** 等待采样加载完成 */
  async ready() {
    await this.instrument.loaded;
  }

  /** 开始播放整段 Solo */
  async play(bars: GeneratedBar[], bpm: number) {
    await Tone.start();
    await this.instrument.loaded;
    this.stop();

    const transport = Tone.getTransport();
    transport.bpm.value = bpm;
    const spb = 60 / bpm; // 每拍秒数

    let time = 0;

    bars.forEach((bar, barIndex) => {
      // —— 和弦伴奏：每小节起点轻拨一次 voicing ——
      if (this.withAccompaniment) {
        const voicing = CHORD_VOICINGS[bar.chord.name] ?? [];
        const barAt = time;
        const padId = transport.schedule((t) => {
          // 轻微琶音，模拟扫弦的先后
          voicing.forEach((n, k) => {
            this.pad.synth.triggerAttackRelease(
              n,
              spb * 3.6,
              t + k * 0.018,
              0.5,
            );
          });
        }, barAt);
        this.scheduledIds.push(padId);
      }

      // —— 主旋律：逐音，加入人性化 ——
      bar.notes.forEach((note, noteIndex) => {
        const dur = note.beats * spb;
        const noteName = `${note.note}${note.octave}`;

        // 人性化 1：起拍微抢/微拖（±12ms）
        const at = time + jitter(0.012);

        // 人性化 2：力度起伏——重拍(整拍起点)更强，弱位更轻，首尾音略突出
        const isStrong = Math.abs(time / spb - Math.round(time / spb)) < 0.01;
        const isEdge = noteIndex === 0 || noteIndex === bar.notes.length - 1;
        let vel = isStrong ? 0.82 : 0.6;
        if (isEdge) vel += 0.08;
        vel += jitter(0.07);
        vel = Math.max(0.35, Math.min(1, vel));

        // 人性化 3：时值轻微连音重叠，让乐句不僵硬
        const sustain = dur * (0.92 + Math.random() * 0.12);

        const id = transport.schedule((t) => {
          this.instrument.sampler.triggerAttackRelease(
            noteName,
            sustain,
            t,
            vel,
          );
          Tone.getDraw().schedule(() => {
            this.onPosition?.({ barIndex, noteIndex });
          }, t);
        }, at);
        this.scheduledIds.push(id);

        time += dur;
      });
    });

    const endId = transport.schedule((t) => {
      Tone.getDraw().schedule(() => {
        this.onEnd?.();
        this.onPosition?.({ barIndex: -1, noteIndex: -1 });
      }, t);
    }, time + 0.1);
    this.scheduledIds.push(endId);

    transport.start();
  }

  stop() {
    const transport = Tone.getTransport();
    transport.stop();
    transport.cancel(0);
    this.scheduledIds = [];
    this.instrument.sampler.releaseAll();
    this.pad.synth.releaseAll();
    this.onPosition?.({ barIndex: -1, noteIndex: -1 });
  }

  dispose() {
    this.stop();
    this.instrument.dispose();
    this.pad.dispose();
  }
}
