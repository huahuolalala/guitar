import * as Tone from "tone";

/** 音色：清音电吉他 / 失真电吉他 / 木吉他 */
export type Timbre = "clean" | "distortion" | "acoustic";

export const TIMBRES: { value: Timbre; label: string }[] = [
  { value: "clean", label: "清音电吉他" },
  { value: "distortion", label: "失真电吉他" },
  { value: "acoustic", label: "木吉他" },
];

const ELECTRIC_BASE =
  "https://nbrosowsky.github.io/tonejs-instruments/samples/guitar-electric/";
const ACOUSTIC_BASE =
  "https://nbrosowsky.github.io/tonejs-instruments/samples/guitar-acoustic/";

// 经探测可用的采样点；Tone.Sampler 会自动变调填补其余音高
const ELECTRIC_URLS: Record<string, string> = {
  "F#2": "Fs2.mp3",
  A2: "A2.mp3",
  C3: "C3.mp3",
  A4: "A4.mp3",
  C5: "C5.mp3",
  "D#5": "Ds5.mp3",
};

const ACOUSTIC_URLS: Record<string, string> = {
  A2: "A2.mp3",
  C3: "C3.mp3",
  E3: "E3.mp3",
  G3: "G3.mp3",
  A3: "A3.mp3",
  C4: "C4.mp3",
  E4: "E4.mp3",
  A4: "A4.mp3",
};

export interface Instrument {
  /** 主旋律采样器（触发音用） */
  sampler: Tone.Sampler;
  /** 采样加载完成 */
  loaded: Promise<void>;
  dispose: () => void;
}

/** 创建一个音色（采样器 + 效果链），输出已连到 destination */
export function createInstrument(timbre: Timbre): Instrument {
  const isAcoustic = timbre === "acoustic";
  const sampler = new Tone.Sampler({
    urls: isAcoustic ? ACOUSTIC_URLS : ELECTRIC_URLS,
    baseUrl: isAcoustic ? ACOUSTIC_BASE : ELECTRIC_BASE,
    release: 1,
  });

  const nodes: { dispose: () => void }[] = [sampler];

  if (timbre === "distortion") {
    const dist = new Tone.Distortion(0.32);
    const reverb = new Tone.Reverb({ decay: 1.8, wet: 0.22 });
    const eq = new Tone.EQ3({ low: 1, mid: 2, high: 1 });
    sampler.connect(dist);
    dist.connect(eq);
    eq.connect(reverb);
    reverb.toDestination();
    sampler.volume.value = -4;
    nodes.push(dist, eq, reverb);
  } else if (timbre === "clean") {
    const reverb = new Tone.Reverb({ decay: 1.4, wet: 0.16 });
    sampler.connect(reverb);
    reverb.toDestination();
    sampler.volume.value = -6;
    nodes.push(reverb);
  } else {
    // acoustic
    const reverb = new Tone.Reverb({ decay: 1.2, wet: 0.12 });
    sampler.connect(reverb);
    reverb.toDestination();
    sampler.volume.value = -5;
    nodes.push(reverb);
  }

  return {
    sampler,
    loaded: Tone.loaded(),
    dispose: () => nodes.forEach((n) => n.dispose()),
  };
}

/** 和弦伴奏垫音：柔和合成 pad，低音量铺底，不抢主旋律 */
export function createPad(): { synth: Tone.PolySynth; dispose: () => void } {
  const reverb = new Tone.Reverb({ decay: 2.2, wet: 0.3 });
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.25, decay: 0.3, sustain: 0.5, release: 1.6 },
  });
  synth.connect(reverb);
  reverb.toDestination();
  synth.volume.value = -20;
  return {
    synth,
    dispose: () => {
      synth.dispose();
      reverb.dispose();
    },
  };
}

/** 各和弦的伴奏 voicing（低八度，垫底不抢旋律） */
export const CHORD_VOICINGS: Record<string, string[]> = {
  C: ["C3", "E3", "G3"],
  Am: ["A2", "C3", "E3"],
  F: ["F2", "A2", "C3"],
  G: ["G2", "B2", "D3"],
};
