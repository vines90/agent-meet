import assert from "node:assert/strict";
import { describe, it } from "vitest";
import type { SpeakerCentroid } from "../src/db/schema";
import {
  assignSpeakerByVoiceprint,
  extractVoiceprintFromWav,
  renameVoiceprintCentroids,
} from "../src/lib/voiceprint";
import { generateApiKey, hashApiKey, hashPassword, verifyPassword } from "../src/lib/auth";
import { signWebhookPayload } from "../src/lib/webhooks";

function makeSineWav(freqHz: number, durationSec = 1.2, sampleRate = 16000): Buffer {
  const n = Math.floor(sampleRate * durationSec);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i += 1) {
    const t = i / sampleRate;
    const s =
      0.5 * Math.sin(2 * Math.PI * freqHz * t) +
      0.25 * Math.sin(2 * Math.PI * freqHz * 2.1 * t) +
      0.15 * Math.sin(2 * Math.PI * freqHz * 3.4 * t);
    buf.writeInt16LE(Math.round(s * 24000), 44 + i * 2);
  }
  return buf;
}

describe("voiceprint speaker diarization", () => {
  it("clusters same speaker and separates distinct speakers", () => {
    const lowVoiceA = extractVoiceprintFromWav(makeSineWav(125));
    const lowVoiceB = extractVoiceprintFromWav(makeSineWav(128));
    const highVoice = extractVoiceprintFromWav(makeSineWav(295));

    assert.ok(lowVoiceA && lowVoiceB && highVoice);

    let centroids: SpeakerCentroid[] = [];
    const r1 = assignSpeakerByVoiceprint(centroids, lowVoiceA.vector, lowVoiceA.speechSec, {}, null);
    centroids = r1.centroids;
    assert.equal(r1.speaker, "说话人1");

    const r2 = assignSpeakerByVoiceprint(centroids, lowVoiceB.vector, lowVoiceB.speechSec, {}, r1.speaker);
    centroids = r2.centroids;
    assert.equal(r2.speaker, "说话人1");

    const r3 = assignSpeakerByVoiceprint(centroids, highVoice.vector, highVoice.speechSec, {}, r2.speaker);
    centroids = r3.centroids;
    assert.equal(r3.speaker, "说话人2");

    const renamed = renameVoiceprintCentroids(centroids, "说话人2", "张总");
    assert.equal(renamed.some((c) => c.label === "张总"), true);
    const merged = renameVoiceprintCentroids(renamed, "说话人1", "张总");
    assert.equal(merged.length, 1);
    assert.equal(merged[0]?.label, "张总");
    assert.ok((merged[0]?.sec ?? 0) > 2.5);
  });
});

describe("auth & webhook helpers", () => {
  it("hashes and verifies passwords & api keys", () => {
    const hashed = hashPassword("super-secret-123");
    assert.equal(verifyPassword("super-secret-123", hashed), true);
    assert.equal(verifyPassword("wrong-pass", hashed), false);

    const key = generateApiKey();
    assert.ok(key.rawKey.startsWith("am_live_"));
    assert.equal(hashApiKey(key.rawKey), key.hash);
  });

  it("produces deterministic HMAC-SHA256 webhook signatures", () => {
    const sig1 = signWebhookPayload("whsec_test", '{"event":"segment.created"}');
    const sig2 = signWebhookPayload("whsec_test", '{"event":"segment.created"}');
    assert.equal(sig1, sig2);
    assert.ok(sig1.startsWith("sha256="));
    assert.equal(sig1.length, 71);
  });
});
