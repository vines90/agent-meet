#!/usr/bin/env bash
# 本地验证 MCP Apps 卡片：resources/list、resources/read、tools/call 的 _meta.ui
set -u
cd "$(dirname "$0")/.." || exit 1

npm run dev > /tmp/dev-verify.log 2>&1 &
DEVPID=$!
cleanup() { kill $DEVPID 2>/dev/null; wait $DEVPID 2>/dev/null; }
trap cleanup EXIT

B=http://127.0.0.1:3200
for _ in $(seq 1 40); do
  sleep 2
  if curl -s -o /dev/null --max-time 3 "$B/"; then break; fi
done

E="verify-$(date +%s)@test.dev"
curl -s --max-time 20 -X POST -H "Content-Type: application/json" \
  -d "{\"name\":\"v\",\"email\":\"$E\",\"password\":\"test123456\"}" \
  "$B/api/auth/register" -o /tmp/v-reg.json
KEY=$(python3 -c "import json;print(json.load(open('/tmp/v-reg.json')).get('initialApiKey',''))")
echo "KEY=${KEY:0:16}..."

rpc() {
  curl -s --max-time 25 -X POST -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d "$1" "$B/api/mcp"
}

echo ""
echo "--- 1. resources/list ---"
rpc '{"jsonrpc":"2.0","id":1,"method":"resources/list"}' -o /tmp/v-list.json
rpc '{"jsonrpc":"2.0","id":1,"method":"resources/list"}' > /tmp/v-list.json
python3 -c "
import json
d=json.load(open('/tmp/v-list.json'))
for r in d['result']['resources']:
    print(f\"  {r['uri']}  {r['mimeType']}  {r['name']}\")
"

echo ""
echo "--- 2. resources/read (内联 HTML) ---"
rpc '{"jsonrpc":"2.0","id":2,"method":"resources/read","params":{"uri":"ui://agent-meet/recorder.html"}}' > /tmp/v-read.json
python3 -c "
import json
d=json.load(open('/tmp/v-read.json'))
c=d['result']['contents'][0]
h=c['text']
print(f\"  mime={c['mimeType']}  bytes={len(h)}\")
print(f\"  内联视图脚本: {'ui/initialize' in h}\")
print(f\"  无外部 script src: {'<script src' not in h}\")
print(f\"  无 __VIEW_JS__ 占位残留: {'__VIEW_JS__' not in h}\")
"

echo ""
echo "--- 3. tools/list 的 _meta.ui ---"
rpc '{"jsonrpc":"2.0","id":3,"method":"tools/list"}' > /tmp/v-tools.json
python3 -c "
import json
d=json.load(open('/tmp/v-tools.json'))
for t in d['result']['tools']:
    ui=(t.get('_meta') or {}).get('ui',{}).get('resourceUri')
    print(f\"  {t['name']:26s} {'-> ' + ui if ui else '(纯文本)'}\")
"

echo ""
echo "--- 4. tools/call meeting_start：结构化 + 文本降级 + _meta ---"
rpc '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"meeting_start","arguments":{"title":"卡片验证会议"}}}' > /tmp/v-start.json
python3 -c "
import json
d=json.load(open('/tmp/v-start.json'))['result']
sc=d['structuredContent']
print(f\"  meeting.title = {sc['meeting']['title']}\")
print(f\"  liveUrl = {sc['meeting']['liveUrl']}\")
print(f\"  _meta.ui = {d.get('_meta',{}).get('ui',{}).get('resourceUri')}\")
txt=d['content'][0]['text']
print('  --- 文本降级（不支持卡片的客户端看到的内容）---')
for line in txt.split(chr(10))[:6]:
    print('   ', line)
"

echo ""
echo "--- 5. tools/call meeting_list：Markdown 而非 JSON ---"
rpc '{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"meeting_list","arguments":{"limit":3}}}' > /tmp/v-list2.json
python3 -c "
import json
d=json.load(open('/tmp/v-list2.json'))['result']
print(d['content'][0]['text'][:400])
"

echo ""
echo "--- 6. 卡片 HTML 独立可访问 ---"
curl -s -o /dev/null -w "  /api/mcp/app -> %{http_code}\n" --max-time 15 "$B/api/mcp/app"

echo ""
echo "ALL CHECKS DONE"
