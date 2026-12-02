import { zh } from "./messages/zh";
import { en } from "./messages/en";
import type { Locale } from "./config";
import type { Messages } from "./messages/zh";

export * from "./config";
export type { Messages };

const DICTS: Record<Locale, Messages> = { zh, en };

/** 词典是纯静态对象，体积很小（几十 KB），服务端与客户端都可同步获取 */
export function getMessages(lang: Locale): Messages {
  return DICTS[lang];
}
