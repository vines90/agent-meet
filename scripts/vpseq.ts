import { readFileSync } from "node:fs";
import type { SpeakerCentroid } from "../src/db/schema";
import { assignSpeakerByVoiceprint, extractVoiceprintFromWav } from "../src/lib/voiceprint";

const files = process.argv.slice(2);

let centroids: SpeakerCentroid[] = [];
let prev = "";

for (const f of files) {
  const vp = extractVoiceprintFromWav(new Uint8Array(readFileSync(f)));
  if (!vp) {
    console.log(f.split("/").pop(), "NO VECTOR");
    continue;
  }
  const r = assignSpeakerByVoiceprint(centroids, vp.vector, vp.speechSec, {}, prev || null);
  centroids = r.centroids;
  prev = r.speaker;
  console.log(
    (f.split("/").pop() ?? f).padEnd(14),
    "->",
    r.speaker,
    "| centroids:",
    centroids.map((c) => `${c.label}(${c.sec}s)`).join(", "),
  );
}
