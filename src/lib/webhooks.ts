import { createHmac } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb, webhooks, type WebhookEvent } from "@/db";

export function signWebhookPayload(secret: string, body: string): string {
  return `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
}

/** 异步向该工作区订阅了对应事件的 Webhook 推送 HMAC 签名回调（不阻塞主流程）。 */
export async function dispatchWebhook(
  workspaceId: string,
  event: WebhookEvent,
  data: Record<string, unknown>,
): Promise<void> {
  const db = getDb();
  const hooks = await db
    .select()
    .from(webhooks)
    .where(and(eq(webhooks.workspaceId, workspaceId), eq(webhooks.active, true)));

  const matched = hooks.filter((h) => h.events.includes(event));
  if (matched.length === 0) return;

  const body = JSON.stringify({
    event,
    timestamp: new Date().toISOString(),
    data,
  });

  await Promise.allSettled(
    matched.map(async (hook) => {
      let status = 0;
      try {
        const res = await fetch(hook.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-AgentMeet-Event": event,
            "X-AgentMeet-Signature": signWebhookPayload(hook.secret, body),
          },
          body,
          signal: AbortSignal.timeout(8_000),
        });
        status = res.status;
      } catch {
        status = 0;
      }
      await db
        .update(webhooks)
        .set({ lastStatus: status, lastDeliveredAt: new Date() })
        .where(eq(webhooks.id, hook.id))
        .catch(() => {});
    }),
  );
}
