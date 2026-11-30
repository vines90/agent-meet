import { readFileSync } from "node:fs";
import { cosineSimilarity, extractVoiceprintFromWav } from "../src/lib/voiceprint";

const files = process.argv.slice(2);
const vecs: { f: string; v: number[]; sec: number }[] = [];
for (const f of files) {
  const bytes = new Uint8Array(readFileSync(f));
  const vp = extractVoiceprintFromWav(bytes);
  if (!vp) {
    console.log(f, "NO VECTOR");
    continue;
  }
  vecs.push({ f, v: vp.vector, sec: vp.speechSec });
  console.log(
    f.split("/").pop(),
    "sec=",
    vp.speechSec.toFixed(2),
    "pitch=",
    vp.vector.slice(30, 33).map((x) => x.toFixed(2)).join(","),
    "mfcc0-2=",
    vp.vector.slice(0, 3).map((x) => x.toFixed(3)).join(","),
  );
}
for (let i = 0; i < vecs.length; i += 1) {
  for (let j = i + 1; j < vecs.length; j += 1) {
    console.log(
      "sim",
      vecs[i]!.f.split("/").pop(),
      "vs",
      vecs[j]!.f.split("/").pop(),
      "=",
      cosineSimilarity(vecs[i]!.v, vecs[j]!.v).toFixed(4),
    );
  }
}
