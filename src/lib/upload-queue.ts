"use client";

/**
 * 本地 IndexedDB 弱网续传队列 + 异步翻译补齐
 */
const DB = "agent-meet-recorder";
const STORE = "chunks";

interface Pending {
  id?: number;
  token: string;
  seq: number;
  startMs: number;
  wav: Blob;
}

export type LiveSegment = {
  id?: string;
  seq: number;
  startMs: number;
  endMs: number;
  speaker: string | null;
  text: string;
  translation: string | null;
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE, { keyPath: "id", autoIncrement: true }).createIndex("token", "token");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const enqueueChunk = (item: Pending) => tx("readwrite", (s) => s.add(item));
const pendingFor = (token: string) =>
  tx<Pending[]>("readonly", (s) => s.index("token").getAll(token) as IDBRequest<Pending[]>);
const removeChunk = (id: number) => tx("readwrite", (s) => s.delete(id));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function drainLiveChunks(
  token: string,
  handlers: {
    onSegments: (segments: LiveSegment[]) => void;
    onError: (msg: string) => void;
    onPending: (n: number) => void;
    onEnded?: () => void;
    getOptions: () => { translateEnabled: boolean; targetLang: string };
    stopped: () => boolean;
  },
): Promise<void> {
  let backoff = 1000;
  let lastFailedId: number | null = null;
  let failCount = 0;

  for (;;) {
    const items = (await pendingFor(token)).sort((a, b) => a.seq - b.seq);
    handlers.onPending(items.length);
    if (items.length === 0) {
      if (handlers.stopped()) return;
      await sleep(300);
      continue;
    }

    const item = items[0]!;
    const opts = handlers.getOptions();
    const form = new FormData();
    form.append("file", item.wav, `${item.seq}.wav`);
    form.append("seq", String(item.seq));
    form.append("startMs", String(item.startMs));
    form.append("translateEnabled", String(opts.translateEnabled));
    form.append("targetLang", opts.targetLang);
    form.append("asyncTranslate", "true");

    try {
      const res = await fetch(`/api/live/${encodeURIComponent(token)}/segments`, {
        method: "POST",
        body: form,
      });
      if (res.ok) {
        const data = (await res.json()) as { segments?: LiveSegment[] };
        if (Array.isArray(data.segments) && data.segments.length > 0) {
          handlers.onSegments(data.segments);

          if (opts.translateEnabled) {
            const seqs = data.segments.filter((s) => !s.translation).map((s) => s.seq);
            if (seqs.length > 0) {
              const targetLang = opts.targetLang;
              void fetch(`/api/live/${encodeURIComponent(token)}/translate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ targetLang, seqs }),
              })
                .then((r) => (r.ok ? r.json() : null))
                .then((tr: { segments?: LiveSegment[] } | null) => {
                  if (Array.isArray(tr?.segments) && tr.segments.length > 0) {
                    handlers.onSegments(tr.segments);
                  }
                })
                .catch(() => {});
            }
          }
        }
        await removeChunk(item.id!);
        backoff = 1000;
        lastFailedId = null;
        failCount = 0;
        continue;
      }

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if ([408, 429, 500, 502, 503, 504].includes(res.status)) {
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      await removeChunk(item.id!);
      if (res.status === 409 && handlers.onEnded) {
        handlers.onEnded();
        return;
      }
      handlers.onError(data.error ?? `上传失败（${res.status}）`);
    } catch (err) {
      if (lastFailedId === item.id) failCount += 1;
      else {
        lastFailedId = item.id ?? null;
        failCount = 1;
      }
      if (failCount >= 4 && item.id != null) {
        await removeChunk(item.id);
        failCount = 0;
        lastFailedId = null;
        backoff = 1000;
        handlers.onError("有一小段音频无法识别，已自动跳过并继续处理");
        continue;
      }
      handlers.onError(`网络波动，稍后重试：${err instanceof Error ? err.message : String(err)}`);
      await sleep(backoff);
      backoff = Math.min(backoff * 2, 12_000);
    }
  }
}
