// 16kHz PCM AudioWorklet：下采样到 16kHz 单声道并计算 RMS 音量电平
class PcmProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000;
    this.carry = 0;
  }

  process(inputs) {
    const ch = inputs[0]?.[0];
    if (!ch || ch.length === 0) return true;

    let sumSq = 0;
    for (let i = 0; i < ch.length; i += 1) sumSq += ch[i] * ch[i];
    const level = Math.sqrt(sumSq / ch.length);

    const out = [];
    let pos = this.carry;
    while (pos < ch.length) {
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = ch[idx] ?? 0;
      const s1 = ch[idx + 1] ?? s0;
      out.push(s0 * (1 - frac) + s1 * frac);
      pos += this.ratio;
    }
    this.carry = pos - ch.length;

    const pcm = new Float32Array(out);
    this.port.postMessage({ pcm, level }, [pcm.buffer]);
    return true;
  }
}

registerProcessor("pcm-processor", PcmProcessor);
