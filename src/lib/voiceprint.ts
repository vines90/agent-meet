/**
 * 纯 TypeScript 声纹特征提取与在线说话人聚类（适配 Vercel Serverless 无状态环境）
 */
import type { SpeakerCentroid } from "@/db/schema";

const TARGET_RATE = 16000;
const FRAME_SIZE = 512;
const HOP_SIZE = 256;
const NUM_MEL = 20;
const NUM_MFCC = 15;
const MAX_SPEAKERS = 6;

export function parseWavTo16k(bytes: Uint8Array): Float32Array | null {
  if (bytes.byteLength < 44) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const riff = String.fromCharCode(bytes[0]!, bytes[1]!, bytes[2]!, bytes[3]!);
  const wave = String.fromCharCode(bytes[8]!, bytes[9]!, bytes[10]!, bytes[11]!);
  if (riff !== "RIFF" || wave !== "WAVE") return null;

  let offset = 12;
  let channels = 1;
  let rate = TARGET_RATE;
  let bits = 16;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= bytes.byteLength) {
    const id = String.fromCharCode(bytes[offset]!, bytes[offset + 1]!, bytes[offset + 2]!, bytes[offset + 3]!);
    const size = view.getUint32(offset + 4, true);
    const start = offset + 8;
    if (id === "fmt " && start + 16 <= bytes.byteLength) {
      const format = view.getUint16(start, true);
      if (format !== 1 && format !== 0xfffe) return null;
      channels = view.getUint16(start + 2, true);
      rate = view.getUint32(start + 4, true);
      bits = view.getUint16(start + 14, true);
    } else if (id === "data") {
      dataStart = start;
      dataSize = Math.min(size, bytes.byteLength - start);
      break;
    }
    offset = start + size + (size % 2);
  }

  if (dataStart < 0 || bits !== 16 || channels < 1 || rate < 4000) return null;
  const frames = Math.floor(dataSize / (2 * channels));
  if (frames < FRAME_SIZE) return null;

  const mono = new Float32Array(frames);
  for (let i = 0; i < frames; i += 1) {
    let sum = 0;
    for (let ch = 0; ch < channels; ch += 1) {
      sum += view.getInt16(dataStart + (i * channels + ch) * 2, true);
    }
    mono[i] = sum / channels / 32768;
  }

  if (rate === TARGET_RATE) return mono;
  const ratio = rate / TARGET_RATE;
  const out = new Float32Array(Math.floor(mono.length / ratio));
  for (let i = 0; i < out.length; i += 1) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const frac = pos - i0;
    out[i] = (mono[i0] ?? 0) * (1 - frac) + (mono[i0 + 1] ?? mono[i0] ?? 0) * frac;
  }
  return out;
}

const HANN = new Float32Array(FRAME_SIZE);
for (let i = 0; i < FRAME_SIZE; i += 1) {
  HANN[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (FRAME_SIZE - 1)));
}

const hzToMel = (hz: number) => 2595 * Math.log10(1 + hz / 700);
const melToHz = (mel: number) => 700 * (10 ** (mel / 2595) - 1);

const FFT_BINS = FRAME_SIZE / 2 + 1;
const MEL_FILTERS: { start: number; weights: Float32Array }[] = (() => {
  const lowMel = hzToMel(80);
  const highMel = hzToMel(7600);
  const points = new Float32Array(NUM_MEL + 2);
  for (let i = 0; i < points.length; i += 1) {
    const mel = lowMel + ((highMel - lowMel) * i) / (NUM_MEL + 1);
    points[i] = Math.floor(((FRAME_SIZE + 1) * melToHz(mel)) / TARGET_RATE);
  }
  const filters: { start: number; weights: Float32Array }[] = [];
  for (let m = 1; m <= NUM_MEL; m += 1) {
    const left = Math.max(0, Math.floor(points[m - 1]!));
    const center = Math.max(left + 1, Math.floor(points[m]!));
    const right = Math.min(FFT_BINS - 1, Math.max(center + 1, Math.floor(points[m + 1]!)));
    const weights = new Float32Array(right - left + 1);
    for (let k = left; k <= right; k += 1) {
      weights[k - left] =
        k <= center
          ? (k - left) / Math.max(1, center - left)
          : (right - k) / Math.max(1, right - center);
    }
    filters.push({ start: left, weights });
  }
  return filters;
})();

const DCT_COS: Float32Array[] = Array.from({ length: NUM_MFCC }, (_, k) => {
  const row = new Float32Array(NUM_MEL);
  const c = k + 1;
  for (let m = 0; m < NUM_MEL; m += 1) {
    row[m] = Math.cos((Math.PI * c * (m + 0.5)) / NUM_MEL);
  }
  return row;
});

function fftInPlace(re: Float32Array, im: Float32Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i]!;
      re[i] = re[j]!;
      re[j] = tr;
      const ti = im[i]!;
      im[i] = im[j]!;
      im[j] = ti;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const ang = (-2 * Math.PI) / len;
    const wRe = Math.cos(ang);
    const wIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let curRe = 1;
      let curIm = 0;
      for (let j = 0; j < half; j += 1) {
        const uRe = re[i + j]!;
        const uIm = im[i + j]!;
        const vRe = re[i + j + half]! * curRe - im[i + j + half]! * curIm;
        const vIm = re[i + j + half]! * curIm + im[i + j + half]! * curRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
}

function estimatePitchHz(frame: Float32Array): number | null {
  const minLag = Math.floor(TARGET_RATE / 360);
  const maxLag = Math.min(Math.floor(TARGET_RATE / 70), frame.length - 1);
  let energy = 0;
  for (let i = 0; i < frame.length; i += 1) energy += frame[i]! * frame[i]!;
  if (energy < 1e-5) return null;

  let bestLag = -1;
  let bestCorr = 0;
  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let sum = 0;
    const n = frame.length - lag;
    for (let i = 0; i < n; i += 1) sum += frame[i]! * frame[i + lag]!;
    const norm = sum / energy;
    if (norm > bestCorr) {
      bestCorr = norm;
      bestLag = lag;
    }
  }
  if (bestLag < 0 || bestCorr < 0.35) return null;
  return TARGET_RATE / bestLag;
}

export function extractVoiceprintFromWav(bytes: Uint8Array): { vector: number[]; speechSec: number } | null {
  const samples = parseWavTo16k(bytes);
  if (!samples || samples.length < FRAME_SIZE * 2) return null;

  const pre = new Float32Array(samples.length);
  pre[0] = samples[0]!;
  for (let i = 1; i < samples.length; i += 1) pre[i] = samples[i]! - 0.97 * samples[i - 1]!;

  const frameCount = Math.floor((samples.length - FRAME_SIZE) / HOP_SIZE) + 1;
  if (frameCount < 8) return null;
  const rmsList = new Float32Array(frameCount);
  let maxRms = 0;
  for (let f = 0; f < frameCount; f += 1) {
    const start = f * HOP_SIZE;
    let sum = 0;
    for (let i = 0; i < FRAME_SIZE; i += 1) {
      const s = samples[start + i]!;
      sum += s * s;
    }
    const r = Math.sqrt(sum / FRAME_SIZE);
    rmsList[f] = r;
    if (r > maxRms) maxRms = r;
  }
  if (maxRms < 0.008) return null;
  const energyGate = Math.max(0.008, maxRms * 0.16);

  const mfccSum = new Float64Array(NUM_MFCC);
  const mfccSq = new Float64Array(NUM_MFCC);
  const pitches: number[] = [];
  let centroidSum = 0;
  let rolloffSum = 0;
  let zcrSum = 0;
  let activeFrames = 0;

  const re = new Float32Array(FRAME_SIZE);
  const im = new Float32Array(FRAME_SIZE);
  const mag = new Float32Array(FFT_BINS);
  const logMel = new Float32Array(NUM_MEL);
  const rawFrame = new Float32Array(FRAME_SIZE);

  for (let f = 0; f < frameCount; f += 1) {
    if (rmsList[f]! < energyGate) continue;
    const start = f * HOP_SIZE;
    activeFrames += 1;

    let zcr = 0;
    for (let i = 0; i < FRAME_SIZE; i += 1) {
      const s = samples[start + i]!;
      rawFrame[i] = s;
      if (i > 0 && ((s >= 0 && samples[start + i - 1]! < 0) || (s < 0 && samples[start + i - 1]! >= 0))) zcr += 1;
      re[i] = pre[start + i]! * HANN[i]!;
      im[i] = 0;
    }
    zcrSum += zcr / FRAME_SIZE;

    const pitch = estimatePitchHz(rawFrame);
    if (pitch !== null) pitches.push(pitch);

    fftInPlace(re, im);

    let totalPower = 0;
    let weightedBin = 0;
    for (let k = 0; k < FFT_BINS; k += 1) {
      const p = re[k]! * re[k]! + im[k]! * im[k]!;
      mag[k] = p;
      totalPower += p;
      weightedBin += k * p;
    }
    if (totalPower > 1e-10) {
      centroidSum += weightedBin / totalPower / FFT_BINS;
      let acc = 0;
      const target = totalPower * 0.85;
      for (let k = 0; k < FFT_BINS; k += 1) {
        acc += mag[k]!;
        if (acc >= target) {
          rolloffSum += k / FFT_BINS;
          break;
        }
      }
    }

    for (let m = 0; m < NUM_MEL; m += 1) {
      const flt = MEL_FILTERS[m]!;
      let e = 0;
      for (let j = 0; j < flt.weights.length; j += 1) e += mag[flt.start + j]! * flt.weights[j]!;
      logMel[m] = Math.log(Math.max(e, 1e-10));
    }

    for (let k = 0; k < NUM_MFCC; k += 1) {
      const row = DCT_COS[k]!;
      let c = 0;
      for (let m = 0; m < NUM_MEL; m += 1) c += logMel[m]! * row[m]!;
      mfccSum[k]! += c;
      mfccSq[k]! += c * c;
    }
  }

  const speechSec = (activeFrames * HOP_SIZE) / TARGET_RATE;
  if (activeFrames < 10 || speechSec < 0.35) return null;

  const feat: number[] = [];
  for (let k = 0; k < NUM_MFCC; k += 1) {
    const mean = mfccSum[k]! / activeFrames;
    const weight = k === 0 ? 0.35 : 1.0 + k * 0.04;
    feat.push((mean / 12) * weight);
  }
  for (let k = 0; k < NUM_MFCC; k += 1) {
    const mean = mfccSum[k]! / activeFrames;
    const variance = Math.max(0, mfccSq[k]! / activeFrames - mean * mean);
    const weight = k === 0 ? 0.25 : 0.45;
    feat.push((Math.sqrt(variance) / 12) * weight);
  }

  if (pitches.length >= 3) {
    pitches.sort((a, b) => a - b);
    const medianPitch = pitches[Math.floor(pitches.length / 2)]!;
    const meanPitch = pitches.reduce((a, b) => a + b, 0) / pitches.length;
    const logPitch = Math.log2(medianPitch / 150) * 1.8;
    feat.push(logPitch, (medianPitch - 160) / 80, (meanPitch - 160) / 80);
  } else {
    feat.push(0, 0, 0);
  }

  feat.push(
    (centroidSum / activeFrames - 0.2) * 3.0,
    (rolloffSum / activeFrames - 0.35) * 2.5,
    (zcrSum / activeFrames - 0.08) * 6.0,
  );

  let norm = 0;
  for (const x of feat) norm += x * x;
  norm = Math.sqrt(norm) || 1;
  const vector = feat.map((x) => Math.round((x / norm) * 10000) / 10000);
  return { vector, speechSec };
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < len; i += 1) dot += a[i]! * b[i]!;
  return dot;
}

export function assignSpeakerByVoiceprint(
  existingCentroids: readonly SpeakerCentroid[],
  vector: readonly number[],
  speechSec: number,
  aliases: Record<string, string>,
  fallbackSpeaker: string | null,
): { speaker: string; centroids: SpeakerCentroid[] } {
  const centroids: SpeakerCentroid[] = existingCentroids.map((c) => ({
    label: aliases[c.label] ?? c.label,
    sec: c.sec,
    v: [...c.v],
  }));

  const labelFor = (idx: number) => {
    const raw = `说话人${idx + 1}`;
    return aliases[raw] ?? raw;
  };

  if (centroids.length === 0) {
    const label = labelFor(0);
    centroids.push({ label, sec: speechSec, v: [...vector] });
    return { speaker: label, centroids };
  }

  let bestScore = -1;
  let bestIdx = 0;
  for (let i = 0; i < centroids.length; i += 1) {
    const score = cosineSimilarity(centroids[i]!.v, vector);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  const matchThreshold = speechSec >= 2.0 ? 0.9 : speechSec >= 1.0 ? 0.88 : 0.86;
  const newSpeakerThreshold = 0.86;

  // 音高门控：基频差过大时（男女或音色差异明显）强制判定为不同说话人，
  // 避免 MFCC 均值把音色相近但基频不同的两人合并。门限取 0.35（log2 尺度，约 ±27%），
  // 留足同一人情绪/音量波动空间。
  const pitchOf = (v: readonly number[]) => v[30] ?? 0;
  const pitchGap = Math.abs(pitchOf(vector) - pitchOf(centroids[bestIdx]!.v));
  const pitchConflict = pitchGap > 0.35;

  if (bestScore >= matchThreshold && !pitchConflict) {
    const target = centroids[bestIdx]!;
    const w = Math.min(speechSec / (target.sec + speechSec), 0.3);
    let norm = 0;
    const nextV = target.v.map((oldVal, k) => {
      const nv = oldVal * (1 - w) + (vector[k] ?? 0) * w;
      norm += nv * nv;
      return nv;
    });
    norm = Math.sqrt(norm) || 1;
    target.v = nextV.map((x) => Math.round((x / norm) * 10000) / 10000);
    target.sec = Math.round((target.sec + speechSec) * 100) / 100;
    return { speaker: target.label, centroids };
  }

  if ((bestScore < newSpeakerThreshold || pitchConflict) && speechSec >= 0.75 && centroids.length < MAX_SPEAKERS) {
    const used = new Set(centroids.map((c) => c.label));
    let idx = centroids.length;
    while (used.has(labelFor(idx))) idx += 1;
    const label = labelFor(idx);
    centroids.push({ label, sec: Math.round(speechSec * 100) / 100, v: [...vector] });
    return { speaker: label, centroids };
  }

  const chosen =
    !pitchConflict && bestScore >= 0.72 ? centroids[bestIdx]!.label : (fallbackSpeaker ?? centroids[bestIdx]!.label);
  return { speaker: chosen, centroids };
}

export function renameVoiceprintCentroids(
  existingCentroids: readonly SpeakerCentroid[],
  from: string,
  to: string,
): SpeakerCentroid[] {
  const result: SpeakerCentroid[] = [];
  for (const c of existingCentroids) {
    const label = c.label === from ? to : c.label;
    const existing = result.find((x) => x.label === label);
    if (!existing) {
      result.push({ label, sec: c.sec, v: [...c.v] });
    } else {
      const totalSec = existing.sec + c.sec;
      let norm = 0;
      const merged = existing.v.map((val, k) => {
        const nv = (val * existing.sec + (c.v[k] ?? 0) * c.sec) / Math.max(totalSec, 0.01);
        norm += nv * nv;
        return nv;
      });
      norm = Math.sqrt(norm) || 1;
      existing.v = merged.map((x) => Math.round((x / norm) * 10000) / 10000);
      existing.sec = Math.round(totalSec * 100) / 100;
    }
  }
  return result;
}
