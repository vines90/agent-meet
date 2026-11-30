"use client";

/**
 * 浏览器端 16kHz PCM 双路音频采集（支持纯麦克风 / 麦克风+标签页或系统音频混录）+ 停顿切段 + WAV 编码
 */
export const SAMPLE_RATE = 16000;

export type CaptureMode = "mic" | "mix";

export interface AudioCapture {
  mode: CaptureMode;
  stop: () => Promise<void>;
}

/**
 * 启动音频采集：
 * - mode="mic"：仅采集麦克风（适合线下会议/外放）；
 * - mode="mix"：采集麦克风 + 浏览器标签页/屏幕共享音频（适合戴耳机开 Zoom / Google Meet / Teams / 腾讯会议）。
 */
export async function startAudioCapture(
  mode: CaptureMode,
  onChunk: (pcm: Float32Array, level: number) => void,
): Promise<AudioCapture> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("当前浏览器不支持录音，请使用 Chrome / Edge / Safari 并通过 HTTPS 打开");
  }

  const micStream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });

  let displayStream: MediaStream | null = null;
  if (mode === "mix") {
    if (!navigator.mediaDevices.getDisplayMedia) {
      micStream.getTracks().forEach((t) => t.stop());
      throw new Error("当前浏览器不支持采集标签页/系统音频，请使用桌面版 Chrome 或 Edge");
    }
    try {
      displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      // 只需要音轨，立即停掉视频轨节省资源
      displayStream.getVideoTracks().forEach((t) => t.stop());
      if (displayStream.getAudioTracks().length === 0) {
        displayStream.getTracks().forEach((t) => t.stop());
        micStream.getTracks().forEach((t) => t.stop());
        throw new Error("未勾选「同时分享标签页音频 / 系统音频」，请重新选择并勾选音频");
      }
    } catch (err) {
      micStream.getTracks().forEach((t) => t.stop());
      throw err;
    }
  }

  const ctx = new AudioContext();
  await ctx.audioWorklet.addModule("/pcm-worklet.js");

  const node = new AudioWorkletNode(ctx, "pcm-processor");
  node.port.onmessage = (e: MessageEvent<{ pcm: Float32Array; level: number }>) => {
    onChunk(e.data.pcm, e.data.level);
  };

  const micSource = ctx.createMediaStreamSource(micStream);
  if (displayStream) {
    // 混音器：将麦克风与远端会议音频合并为单路 16kHz PCM
    const mixer = ctx.createGain();
    mixer.gain.value = 1;
    const micGain = ctx.createGain();
    micGain.gain.value = 0.9;
    const sysGain = ctx.createGain();
    sysGain.gain.value = 0.95;

    const sysSource = ctx.createMediaStreamSource(displayStream);
    micSource.connect(micGain).connect(mixer);
    sysSource.connect(sysGain).connect(mixer);
    mixer.connect(node);
  } else {
    micSource.connect(node);
  }

  // 静音输出以驱动 AudioWorklet 处理，不回放避免啸叫
  const sink = ctx.createGain();
  sink.gain.value = 0;
  node.connect(sink).connect(ctx.destination);

  return {
    mode,
    async stop() {
      node.disconnect();
      micStream.getTracks().forEach((t) => t.stop());
      displayStream?.getTracks().forEach((t) => t.stop());
      await ctx.close().catch(() => {});
    },
  };
}

/** 停顿切段器：说完一句停顿 ~700ms 即切段，最长 22 秒强制切段 */
export class PauseSegmenter {
  private chunks: Float32Array[] = [];
  private totalSamples = 0;
  private startMs = 0;
  private elapsedSamples = 0;
  private silentSamples = 0;
  private hasSpeech = false;

  private readonly speechThreshold = 0.014;
  private readonly pauseSamples = Math.round(SAMPLE_RATE * 0.72);
  private readonly minSamples = Math.round(SAMPLE_RATE * 1.1);
  private readonly maxSamples = Math.round(SAMPLE_RATE * 22);

  constructor(private readonly onSegment: (wav: Blob, startMs: number) => void, initialOffsetMs = 0) {
    this.elapsedSamples = Math.round((initialOffsetMs / 1000) * SAMPLE_RATE);
    this.startMs = initialOffsetMs;
  }

  push(pcm: Float32Array, level: number) {
    if (this.chunks.length === 0) {
      this.startMs = Math.round((this.elapsedSamples / SAMPLE_RATE) * 1000);
    }
    this.chunks.push(pcm);
    this.totalSamples += pcm.length;
    this.elapsedSamples += pcm.length;

    if (level >= this.speechThreshold) {
      this.hasSpeech = true;
      this.silentSamples = 0;
    } else {
      this.silentSamples += pcm.length;
    }

    const hitPause = this.hasSpeech && this.totalSamples >= this.minSamples && this.silentSamples >= this.pauseSamples;
    const hitMax = this.totalSamples >= this.maxSamples;
    if (hitPause || hitMax) {
      this.emit();
    }
  }

  flush() {
    if (this.hasSpeech && this.totalSamples >= Math.round(SAMPLE_RATE * 0.45)) {
      this.emit();
    } else {
      this.reset();
    }
  }

  private emit() {
    const merged = new Float32Array(this.totalSamples);
    let offset = 0;
    for (const c of this.chunks) {
      merged.set(c, offset);
      offset += c.length;
    }
    const wav = encodeWav(merged, SAMPLE_RATE);
    const startMs = this.startMs;
    this.reset();
    this.onSegment(wav, startMs);
  }

  private reset() {
    this.chunks = [];
    this.totalSamples = 0;
    this.silentSamples = 0;
    this.hasSpeech = false;
  }
}

export function encodeWav(samples: Float32Array, sampleRate = SAMPLE_RATE): Blob {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buf);
  const write = (off: number, s: string) => {
    for (let i = 0; i < s.length; i += 1) view.setUint8(off + i, s.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i += 1) {
    const v = Math.max(-1, Math.min(1, samples[i]!));
    view.setInt16(44 + i * 2, Math.round(v < 0 ? v * 32768 : v * 32767), true);
  }
  return new Blob([buf], { type: "audio/wav" });
}
