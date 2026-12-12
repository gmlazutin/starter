#!/usr/bin/env bash
# Приёмочный smoke-тест Next.js API. Требует запущенный сервер.
# Использование: bash scripts/acceptance.sh [base_url]
set -euo pipefail

BASE="${1:-http://localhost:3001}"
pass=0
fail=0

check() {
  local name="$1" expected="$2" actual="$3"
  if [[ "$actual" == "$expected" ]]; then
    echo "  ✓ $name"; pass=$((pass + 1))
  else
    echo "  ✗ $name (ожидали $expected, получили $actual)"; fail=$((fail + 1))
  fi
}

code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

echo "Приёмка Next.js API: $BASE"

check "health 200" 200 "$(code "$BASE/api/health")"
check "empty post 400" 400 "$(code -X POST "$BASE/api/posts" -H 'Content-Type: application/json' -d '{}')"

create=$(curl -s -X POST "$BASE/api/posts" -H 'Content-Type: application/json' \
  -d '{"title":"Smoke","body":"test","author":"QA"}')
id=$(printf '%s' "$create" | sed -E 's/.*"id":"([^"]+)".*/\1/')

check "create 201" 201 "$(code -X POST "$BASE/api/posts" -H 'Content-Type: application/json' -d '{"title":"S2","body":"b","author":"QA"}')"
check "list 200" 200 "$(code "$BASE/api/posts")"

if [[ -n "$id" && "$id" != "$create" ]]; then
  check "get 200" 200 "$(code "$BASE/api/posts/$id")"
  check "delete 204" 204 "$(code -X DELETE "$BASE/api/posts/$id")"
  check "delete again 404" 404 "$(code -X DELETE "$BASE/api/posts/$id")"
else
  echo "  ✗ не удалось получить id поста"; fail=$((fail + 1))
fi

check "missing 404" 404 "$(code "$BASE/api/posts/no-such-id")"

# SSE держит соединение открытым. Тайм-аут curl (28) допустим только после ready.
curl_status=0
sse=$(curl -fsN --max-time 2 "$BASE/api/chat/stream") || curl_status=$?
if [[ $curl_status == 0 || $curl_status == 28 ]] &&
   grep -Fxq 'data: {"type":"ready"}' <<< "$sse"; then
  echo "  ✓ SSE ready"; pass=$((pass + 1))
else
  echo "  ✗ SSE ready (curl=$curl_status)"; fail=$((fail + 1))
fi

echo "Итог: pass=$pass fail=$fail"
[[ $fail -eq 0 ]]
