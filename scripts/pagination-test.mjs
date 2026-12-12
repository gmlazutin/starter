// Запуск на стенде с тремя или более постами: node scripts/pagination-test.mjs [base_url]
import assert from 'node:assert/strict';

const base = process.argv[2] ?? 'http://localhost:3001';

async function page(limit, offset) {
  const url = new URL('/api/posts', base);
  url.searchParams.set('limit', limit);
  url.searchParams.set('offset', offset);
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.ok(Number.isInteger(data.total) && data.total >= 0);
  assert.equal(response.headers.get('x-total-count'), String(data.total));
  assert.ok(Array.isArray(data.items));
  assert.equal(data.items.length, Math.max(0, Math.min(data.limit, data.total - data.offset)));
  return data;
}

const first = await page(2, 0);
assert.ok(first.total >= 3, 'Для проверки перехода между страницами нужно минимум три поста');
const second = await page(2, 2);
assert.deepEqual([first.limit, first.offset, second.limit, second.offset], [2, 0, 2, 2]);
assert.equal(second.total, first.total);

const ids = [...first.items, ...second.items].map(post => post.id);
assert.equal(new Set(ids).size, ids.length, 'Посты на соседних страницах повторяются');
const capped = await page(500, -15);
assert.deepEqual([capped.limit, capped.offset], [100, 0]);
assert.deepEqual(capped.items.slice(0, 4).map(post => post.id), ids);

const empty = await page(2, first.total);
assert.equal(empty.total, first.total);
assert.deepEqual(empty.items, []);
console.log('Пагинация API, границы и X-Total-Count проверены');
